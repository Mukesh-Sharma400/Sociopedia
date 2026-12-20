import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    from: { type: String, required: true },
    to: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);
messageSchema.index({ from: 1, to: 1 });
messageSchema.index({ to: 1, read: 1 });

export default mongoose.model("Message", messageSchema);
