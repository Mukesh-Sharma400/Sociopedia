import express from "express";
import {
  getNotifications,
  getUnreadCounts,
  markAllRead,
} from "../controllers/notifications.js";

const router = express.Router();

router.get("/", getNotifications);
router.get("/counts", getUnreadCounts);
router.post("/read", markAllRead);

export default router;
