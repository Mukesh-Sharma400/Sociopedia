import Comment from "../models/Comment.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { handler, HttpError } from "../middleware/handler.js";
import { deletePicture } from "../middleware/upload.js";
import { notify, unnotify } from "../services/notify.js";
import { findSummaries, presentPosts } from "../services/present.js";

const PAGE_SIZE = 10;

const findPost = async (id) => {
  const post = await Post.findById(id);
  if (!post) throw new HttpError(404, "This post doesn't exist any more.");
  return post;
};

const findOwnPost = async (req) => {
  const post = await findPost(req.params.id);
  if (post.userId !== req.user.id) {
    throw new HttpError(403, "You can only change your own posts.");
  }
  return post;
};

const presentPost = async (post, req) => {
  const [presented] = await presentPosts([post], req.user.id);
  if (!presented) throw new HttpError(404, "This post doesn't exist any more.");
  return presented;
};

/* CREATE */
export const createPost = handler(async (req, res) => {
  const description = String(req.body?.description ?? "").trim();
  if (!description && !req.file) {
    throw new HttpError(400, "Write something or add an image.");
  }
  if (!(await User.exists({ _id: req.user.id }))) {
    throw new HttpError(401, "Please log in again.");
  }
  const post = await Post.create({
    userId: req.user.id,
    description,
    picturePath: req.file?.filename,
  });
  res.status(201).json(await presentPost(post, req));
});

/* READ */
// ?feed=friends or ?userId= narrow the posts down, ?before= gets the next page.
export const getPosts = handler(async (req, res) => {
  const { feed, userId, before } = req.query;
  const filter = {};
  if (userId) {
    filter.userId = String(userId);
  } else if (feed === "friends") {
    const me = await User.findById(req.user.id).select("friends").lean();
    filter.userId = { $in: [req.user.id, ...(me?.friends ?? [])] };
  }
  if (before) filter._id = { $lt: String(before) };

  // One more than a page shows whether there is a next page.
  const posts = await Post.find(filter)
    .sort("-_id")
    .limit(PAGE_SIZE + 1);
  const page = posts.slice(0, PAGE_SIZE);
  res.json({
    posts: await presentPosts(page, req.user.id),
    next: posts.length > PAGE_SIZE ? page.at(-1).id : null,
  });
});

/* The posts with the most likes among the latest ones */
export const getPopularPosts = handler(async (req, res) => {
  const latest = await Post.find().sort("-_id").limit(100);
  const popular = latest
    .filter((post) => post.likes?.size)
    .sort((a, b) => b.likes.size - a.likes.size)
    .slice(0, 4);
  res.json(await presentPosts(popular, req.user.id));
});

export const getPost = handler(async (req, res) => {
  res.json(await presentPost(await findPost(req.params.id), req));
});

/* UPDATE */
export const updatePost = handler(async (req, res) => {
  const post = await findOwnPost(req);
  const description = String(req.body?.description ?? "").trim();
  if (!description && !post.picturePath) {
    throw new HttpError(400, "A post can't be empty.");
  }
  if (description !== post.description) {
    post.description = description;
    post.editedAt = new Date();
    await post.save();
  }
  res.json(await presentPost(post, req));
});

export const likePost = handler(async (req, res) => {
  const me = req.user.id;
  const post = await findPost(req.params.id);
  const like = {
    userId: post.userId,
    actorId: me,
    type: "like",
    postId: post.id,
  };

  const wasLiked = post.likes.get(me);
  if (wasLiked) post.likes.delete(me);
  else post.likes.set(me, true);

  // Saving only writes this user's like, so simultaneous likes are all kept.
  await post.save();
  await (wasLiked ? unnotify(like) : notify(like));
  res.json(await presentPost(post, req));
});

/* DELETE */
export const deletePost = handler(async (req, res) => {
  const post = await findOwnPost(req);
  await post.deleteOne();
  await Promise.all([
    Comment.deleteMany({ postId: post.id }),
    unnotify({ postId: post.id }),
    deletePicture(post.picturePath),
  ]);
  res.json({ _id: post.id });
});

/* COMMENTS */
const presentComments = async (comments) => {
  const authors = await findSummaries(comments.map(({ userId }) => userId));
  return comments
    .filter(({ userId }) => authors.has(userId))
    .map(({ id, userId, text, createdAt }) => ({
      _id: id,
      author: authors.get(userId),
      text,
      createdAt,
    }));
};

export const getComments = handler(async (req, res) => {
  const comments = await Comment.find({ postId: req.params.id }).sort("_id");
  res.json(await presentComments(comments));
});

export const createComment = handler(async (req, res) => {
  const post = await findPost(req.params.id);
  const text = String(req.body?.text ?? "").trim();
  if (!text) throw new HttpError(400, "Write a comment first.");

  const comment = await Comment.create({
    postId: post.id,
    userId: req.user.id,
    text,
  });
  await notify({
    userId: post.userId,
    actorId: req.user.id,
    type: "comment",
    postId: post.id,
    commentId: comment.id,
  });
  const [presented] = await presentComments([comment]);
  res.status(201).json(presented);
});

/* A comment can be deleted by its author and by the author of the post */
export const deleteComment = handler(async (req, res) => {
  const { id, commentId } = req.params;
  const [post, comment] = await Promise.all([
    findPost(id),
    Comment.findOne({ _id: commentId, postId: id }),
  ]);
  if (!comment)
    throw new HttpError(404, "This comment doesn't exist any more.");
  if (![comment.userId, post.userId].includes(req.user.id)) {
    throw new HttpError(403, "You can't delete this comment.");
  }
  await comment.deleteOne();
  await unnotify({ commentId: comment.id });
  res.json({ _id: comment.id });
});
