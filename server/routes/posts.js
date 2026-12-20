import express from "express";
import {
  createComment,
  createPost,
  deleteComment,
  deletePost,
  getComments,
  getPopularPosts,
  getPost,
  getPosts,
  likePost,
  updatePost,
} from "../controllers/posts.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getPosts);
router.post("/", upload.single("picture"), createPost);
router.get("/popular", getPopularPosts);
router.get("/:id", getPost);
router.patch("/:id", updatePost);
router.delete("/:id", deletePost);
router.patch("/:id/like", likePost);

router.get("/:id/comments", getComments);
router.post("/:id/comments", createComment);
router.delete("/:id/comments/:commentId", deleteComment);

export default router;
