import express from "express";
import {
  getMe,
  getSuggestions,
  getUser,
  getUserFriends,
  searchUsers,
  updateMe,
} from "../controllers/users.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/me", getMe);
router.patch("/me", upload.single("picture"), updateMe);
router.get("/search", searchUsers);
router.get("/suggestions", getSuggestions);
router.get("/:id", getUser);
router.get("/:id/friends", getUserFriends);

export default router;
