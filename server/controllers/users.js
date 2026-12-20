import mongoose from "mongoose";
import FriendRequest from "../models/FriendRequest.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { handler, HttpError } from "../middleware/handler.js";
import { deletePicture } from "../middleware/upload.js";
import { findSummaries, withRelationships } from "../services/present.js";

const SUMMARY_STAGE = {
  $project: {
    firstName: 1,
    lastName: 1,
    occupation: 1,
    location: 1,
    picturePath: 1,
  },
};

const EDITABLE_FIELDS = [
  "firstName",
  "lastName",
  "location",
  "occupation",
  "bio",
  "twitter",
  "linkedin",
];

/* READ */
export const getMe = handler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, "Please log in again.");
  res.json(user);
});

export const getUser = handler(async (req, res) => {
  const { id } = req.params;
  const filter = { _id: id };
  const user =
    id === req.user.id
      ? await User.findById(id)
      : await User.findOneAndUpdate(
          filter,
          { $inc: { profileViews: 1 } },
          { returnDocument: "after", timestamps: false }
        );
  if (!user) throw new HttpError(404, "User not found.");

  const [postCount, [profile]] = await Promise.all([
    Post.countDocuments({ userId: id }),
    withRelationships([user.toJSON()], req.user.id),
  ]);
  const { email, friends, ...visible } = profile;
  res.json({ ...visible, friendCount: friends.length, postCount });
});

export const getUserFriends = handler(async (req, res) => {
  const user = await User.findById(req.params.id).select("friends").lean();
  if (!user) throw new HttpError(404, "User not found.");
  const friends = await findSummaries(user.friends);
  res.json(await withRelationships([...friends.values()], req.user.id));
});

export const searchUsers = handler(async (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (!query) return res.json([]);

  const regex = query.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const users = await User.aggregate([
    {
      $match: {
        $expr: {
          $regexMatch: {
            input: { $concat: ["$firstName", " ", "$lastName"] },
            regex,
            options: "i",
          },
        },
      },
    },
    { $limit: 30 },
    SUMMARY_STAGE,
  ]);
  res.json(await withRelationships(users, req.user.id));
});

/* People the user has no connection with yet, those with mutual friends first */
export const getSuggestions = handler(async (req, res) => {
  const me = await User.findById(req.user.id).select("friends").lean();
  if (!me) throw new HttpError(401, "Please log in again.");
  const requests = await FriendRequest.find({
    $or: [{ from: req.user.id }, { to: req.user.id }],
  }).lean();
  const known = [
    req.user.id,
    ...me.friends,
    ...requests.flatMap(({ from, to }) => [from, to]),
  ];

  const users = await User.aggregate([
    {
      $match: {
        _id: { $nin: known.map((id) => new mongoose.Types.ObjectId(id)) },
      },
    },
    {
      $set: {
        mutualFriends: {
          $size: { $setIntersection: ["$friends", me.friends] },
        },
      },
    },
    { $sort: { mutualFriends: -1, _id: -1 } },
    { $limit: 5 },
    { $project: { ...SUMMARY_STAGE.$project, mutualFriends: 1 } },
  ]);
  res.json(users.map((user) => ({ ...user, relationship: "none" })));
});

/* UPDATE */
export const updateMe = handler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, "Please log in again.");

  for (const field of EDITABLE_FIELDS) {
    if (req.body?.[field] !== undefined) user.set(field, req.body[field]);
  }
  const oldPicture = user.picturePath;
  if (req.file) user.picturePath = req.file.filename;
  await user.save();
  if (req.file) await deletePicture(oldPicture);

  res.json(user);
});
