import Message from "../models/Message.js";
import User from "../models/User.js";
import { handler, HttpError } from "../middleware/handler.js";
import { findSummaries } from "../services/present.js";

const HISTORY_SIZE = 200;

const present = ({ _id, from, text, createdAt }) => ({
  _id,
  from,
  text,
  createdAt,
});

/* Everyone the user has written with, the latest conversation first */
export const getConversations = handler(async (req, res) => {
  const me = req.user.id;
  const conversations = await Message.aggregate([
    { $match: { $or: [{ from: me }, { to: me }] } },
    { $sort: { _id: -1 } },
    {
      $group: {
        _id: { $cond: [{ $eq: ["$from", me] }, "$to", "$from"] },
        last: { $first: "$$ROOT" },
        unread: {
          $sum: {
            $cond: [{ $and: [{ $eq: ["$to", me] }, { $not: "$read" }] }, 1, 0],
          },
        },
      },
    },
    { $sort: { "last._id": -1 } },
  ]);
  const users = await findSummaries(conversations.map(({ _id }) => _id));
  res.json(
    conversations
      .filter(({ _id }) => users.has(_id))
      .map(({ _id, last, unread }) => ({
        user: users.get(_id),
        last: present(last),
        unread,
      }))
  );
});

/* The conversation with one user. Reading it marks their messages as read */
export const getMessages = handler(async (req, res) => {
  const me = req.user.id;
  const { userId } = req.params;
  const [users, viewer, messages] = await Promise.all([
    findSummaries([userId]),
    User.findById(me).select("friends").lean(),
    Message.find({
      $or: [
        { from: me, to: userId },
        { from: userId, to: me },
      ],
    })
      .sort("-_id")
      .limit(HISTORY_SIZE)
      .lean(),
  ]);
  if (!users.has(userId)) throw new HttpError(404, "User not found.");

  await Message.updateMany(
    { from: userId, to: me, read: false },
    { read: true }
  );
  res.json({
    user: users.get(userId),
    canReply: Boolean(viewer?.friends.includes(userId)),
    messages: messages.reverse().map(present),
  });
});

export const sendMessage = handler(async (req, res) => {
  const me = req.user.id;
  const { userId } = req.params;
  const text = String(req.body?.text ?? "").trim();
  if (!text) throw new HttpError(400, "Write a message first.");
  if (!(await User.exists({ _id: userId, friends: me }))) {
    throw new HttpError(403, "You can only send messages to friends.");
  }
  const message = await Message.create({ from: me, to: userId, text });
  res.status(201).json(present(message));
});
