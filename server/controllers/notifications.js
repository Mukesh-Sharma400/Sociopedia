import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import { handler } from "../middleware/handler.js";
import { findSummaries } from "../services/present.js";

/* READ */
export const getNotifications = handler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user.id })
    .sort("-_id")
    .limit(50)
    .lean();
  const actors = await findSummaries(
    notifications.map(({ actorId }) => actorId)
  );
  res.json(
    notifications
      .filter(({ actorId }) => actors.has(actorId))
      .map(({ _id, actorId, type, postId, read, createdAt }) => ({
        _id,
        actor: actors.get(actorId),
        type,
        postId,
        read,
        createdAt,
      }))
  );
});

/* The numbers on the menu's badges */
export const getUnreadCounts = handler(async (req, res) => {
  const [notifications, messages] = await Promise.all([
    Notification.countDocuments({ userId: req.user.id, read: false }),
    Message.countDocuments({ to: req.user.id, read: false }),
  ]);
  res.json({ notifications, messages });
});

/* UPDATE */
export const markAllRead = handler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user.id, read: false },
    { read: true }
  );
  res.json({ notifications: 0 });
});
