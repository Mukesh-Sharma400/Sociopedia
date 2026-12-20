import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    picturePath: String,
    likes: { type: Map, of: Boolean, default: {} },
    editedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
