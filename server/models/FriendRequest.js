import mongoose from "mongoose";

const friendRequestSchema = new mongoose.Schema(
  {
    from: { type: String, required: true },
    to: { type: String, required: true, index: true },
  },
  { timestamps: true }
);
friendRequestSchema.index({ from: 1, to: 1 }, { unique: true });

export default mongoose.model("FriendRequest", friendRequestSchema);
