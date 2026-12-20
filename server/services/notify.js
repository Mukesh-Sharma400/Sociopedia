import Notification from "../models/Notification.js";

/* Tells a user about something another user did */
export const notify = async ({ userId, actorId, type, postId, commentId }) => {
  if (userId === actorId) return;
  await Notification.create({ userId, actorId, type, postId, commentId });
};

/* Takes a notification back, e.g. when a like is removed */
export const unnotify = (filter) => Notification.deleteMany(filter);
