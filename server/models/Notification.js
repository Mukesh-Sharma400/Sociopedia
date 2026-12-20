import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    actorId: { type: String, required: true },
    type: {
      type: String,
      enum: ["like", "comment", "request", "accept"],
      required: true,
    },
    postId: String,
    commentId: String,
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
