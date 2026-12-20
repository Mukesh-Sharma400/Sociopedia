import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 50,
      match: [/^\S+@\S+$/, "Please enter a valid email."],
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    picturePath: {
      type: String,
      default: "",
    },
    friends: {
      type: Array,
      default: [],
    },
    location: { type: String, trim: true, maxlength: 80 },
    occupation: { type: String, trim: true, maxlength: 80 },
    bio: { type: String, trim: true, maxlength: 200 },
    // These are rendered as links, so only real profile addresses are allowed.
    twitter: {
      type: String,
      trim: true,
      match: [
        /^(https:\/\/(www\.)?(x|twitter)\.com\/\S+)?$/,
        "The X link must start with https://x.com/",
      ],
    },
    linkedin: {
      type: String,
      trim: true,
      match: [
        /^(https:\/\/([a-z]+\.)?linkedin\.com\/\S+)?$/,
        "The LinkedIn link must start with https://www.linkedin.com/",
      ],
    },
    profileViews: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    // The password hash must never be part of a response.
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

const User = mongoose.model("User", UserSchema);
export default User;
