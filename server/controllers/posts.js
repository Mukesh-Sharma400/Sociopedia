import Post from "../models/Post.js";
import User from "../models/User.js";
import { discardUpload } from "../middleware/upload.js";

/* CREATE */
export const createPost = async (req, res, next) => {
  try {
    const description = req.body?.description?.trim();
    if (!description) {
      await discardUpload(req);
      return res.status(400).json({ message: "Write something to post." });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      await discardUpload(req);
      return res.status(401).json({ message: "Please log in again." });
    }

    await Post.create({
      userId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      location: user.location,
      description,
      userPicturePath: user.picturePath,
      picturePath: req.file?.filename,
      likes: {},
      comments: [],
    });

    const posts = await Post.find().sort("-createdAt");
    res.status(201).json(posts);
  } catch (err) {
    next(err);
  }
};

/* READ */
export const getFeedPosts = async (req, res, next) => {
  try {
    const posts = await Post.find().sort("-createdAt");
    res.status(200).json(posts);
  } catch (err) {
    next(err);
  }
};

export const getUserPosts = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const posts = await Post.find({ userId }).sort("-createdAt");
    res.status(200).json(posts);
  } catch (err) {
    next(err);
  }
};

/* UPDATE */
export const likePost = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    if (post.likes.get(userId)) {
      post.likes.delete(userId);
    } else {
      post.likes.set(userId, true);
    }

    // Saving only writes this user's like, so simultaneous likes are all kept.
    res.status(200).json(await post.save());
  } catch (err) {
    next(err);
  }
};
