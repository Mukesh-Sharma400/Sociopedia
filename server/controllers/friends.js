import FriendRequest from "../models/FriendRequest.js";
import User from "../models/User.js";
import { handler, HttpError } from "../middleware/handler.js";
import { notify, unnotify } from "../services/notify.js";
import { findSummaries } from "../services/present.js";

/* READ */
export const getRequests = handler(async (req, res) => {
  const requests = await FriendRequest.find({ to: req.user.id }).sort("-_id");
  const users = await findSummaries(requests.map(({ from }) => from));
  res.json(
    requests
      .filter(({ from }) => users.has(from))
      .map(({ from }) => ({ ...users.get(from), relationship: "received" }))
  );
});

/* Sends a friend request, or accepts the one the other user already sent */
export const addFriend = handler(async (req, res) => {
  const me = req.user.id;
  const { id } = req.params;
  if (id === me) throw new HttpError(400, "You can't befriend yourself.");

  const friend = await User.findById(id).select("friends").lean();
  if (!friend) throw new HttpError(404, "User not found.");
  if (friend.friends.includes(me)) return res.json({ relationship: "friends" });

  const accepted = await FriendRequest.findOneAndDelete({ from: id, to: me });
  if (accepted) {
    await Promise.all([
      User.updateOne({ _id: me }, { $addToSet: { friends: id } }),
      User.updateOne({ _id: id }, { $addToSet: { friends: me } }),
      FriendRequest.deleteOne({ from: me, to: id }),
      unnotify({ userId: me, actorId: id, type: "request" }),
      notify({ userId: id, actorId: me, type: "accept" }),
    ]);
    return res.json({ relationship: "friends" });
  }

  const { upsertedCount } = await FriendRequest.updateOne(
    { from: me, to: id },
    {},
    { upsert: true }
  );
  if (upsertedCount) await notify({ userId: id, actorId: me, type: "request" });
  res.json({ relationship: "sent" });
});

/* Unfriends, withdraws a sent request or declines a received one */
export const removeFriend = handler(async (req, res) => {
  const me = req.user.id;
  const { id } = req.params;
  const pair = [
    { from: me, to: id },
    { from: id, to: me },
  ];
  await Promise.all([
    User.updateOne({ _id: id }, { $pull: { friends: me } }),
    User.updateOne({ _id: me }, { $pull: { friends: id } }),
    FriendRequest.deleteMany({ $or: pair }),
    unnotify({
      type: { $in: ["request", "accept"] },
      $or: pair.map(({ from, to }) => ({ actorId: from, userId: to })),
    }),
  ]);
  res.json({ relationship: "none" });
});
