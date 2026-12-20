import express from "express";
import {
  addFriend,
  getRequests,
  removeFriend,
} from "../controllers/friends.js";

const router = express.Router();

router.get("/requests", getRequests);
router.post("/:id", addFriend);
router.delete("/:id", removeFriend);

export default router;
