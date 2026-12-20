import express from "express";
import {
  getConversations,
  getMessages,
  sendMessage,
} from "../controllers/messages.js";

const router = express.Router();

router.get("/", getConversations);
router.get("/:userId", getMessages);
router.post("/:userId", sendMessage);

export default router;
