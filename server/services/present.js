import Comment from "../models/Comment.js";
import FriendRequest from "../models/FriendRequest.js";
import User from "../models/User.js";

const SUMMARY_FIELDS = "firstName lastName occupation location picturePath";

/* Finds users by id, as a Map from id to the fields shown next to a name */
export const findSummaries = async (ids) => {
  const users = await User.find({ _id: { $in: [...new Set(ids)] } })
    .select(SUMMARY_FIELDS)
    .lean();
  return new Map(users.map((user) => [String(user._id), user]));
};

/* Adds how the viewer relates to each user: self, friends, sent, received, none */
export const withRelationships = async (users, viewerId) => {
  const ids = users.map((user) => String(user._id));
  const [viewer, sent, received] = await Promise.all([
    User.findById(viewerId).select("friends").lean(),
    FriendRequest.find({ from: viewerId, to: { $in: ids } }).lean(),
    FriendRequest.find({ to: viewerId, from: { $in: ids } }).lean(),
  ]);
  const friends = new Set(viewer?.friends);
  const sentTo = new Set(sent.map((request) => request.to));
  const receivedFrom = new Set(received.map((request) => request.from));

  return users.map((user, i) => {
    const id = ids[i];
    let relationship = "none";
    if (id === viewerId) relationship = "self";
    else if (friends.has(id)) relationship = "friends";
    else if (sentTo.has(id)) relationship = "sent";
    else if (receivedFrom.has(id)) relationship = "received";
    return { ...user, relationship };
  });
};

export const presentPosts = async (posts, viewerId) => {
  const [authors, counts] = await Promise.all([
    findSummaries(posts.map((post) => post.userId)),
    Comment.aggregate([
      { $match: { postId: { $in: posts.map((post) => post.id) } } },
      { $group: { _id: "$postId", count: { $sum: 1 } } },
    ]),
  ]);
  const commentCounts = new Map(counts.map(({ _id, count }) => [_id, count]));

  return posts
    .filter((post) => authors.has(post.userId))
    .map((post) => ({
      _id: post.id,
      author: authors.get(post.userId),
      description: post.description,
      picturePath: post.picturePath,
      createdAt: post.createdAt,
      editedAt: post.editedAt,
      likeCount: post.likes?.size ?? 0,
      isLiked: Boolean(post.likes?.get(viewerId)),
      commentCount: commentCounts.get(post.id) ?? 0,
    }));
};
