/* Fills an empty database with demo data. Run with: npm run seed
   reset.js uses seed() too, with secret passwords. */
import "dotenv/config";
import bcrypt from "bcrypt";
import { pathToFileURL } from "node:url";
import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import FriendRequest from "../models/FriendRequest.js";
import Message from "../models/Message.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { notify } from "../services/notify.js";
import { friendships, messages, posts, requests, users } from "./index.js";

const DEMO_PASSWORD = "demo1234";

/** Adds the demo data. password gives each user's password. */
export const seed = async (password = () => DEMO_PASSWORD) => {
  const hashes = await Promise.all(
    users.map(() => bcrypt.hash(password(), 10))
  );
  const ids = users.map(() => new mongoose.Types.ObjectId().toString());

  await User.create(
    users.map((user, i) => ({
      ...user,
      _id: ids[i],
      password: hashes[i],
      friends: friendships
        .filter((pair) => pair.includes(i))
        .map(([a, b]) => ids[a === i ? b : a]),
    }))
  );

  for (const { author, likes, comments, ...fields } of posts) {
    const post = await Post.create({
      ...fields,
      userId: ids[author],
      likes: Object.fromEntries(likes.map((i) => [ids[i], true])),
    });
    for (const [i, text] of comments) {
      await Comment.create({ postId: post.id, userId: ids[i], text });
    }
  }
  for (const [from, to] of requests) {
    await FriendRequest.create({ from: ids[from], to: ids[to] });
    await notify({ userId: ids[to], actorId: ids[from], type: "request" });
  }
  for (const [from, to, text] of messages) {
    await Message.create({ from: ids[from], to: ids[to], text });
  }
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await mongoose.connect(process.env.MONGO_URL);
  if (await User.exists({})) {
    console.error("The database already has users, so nothing was added.");
    process.exitCode = 1;
  } else {
    await seed();
    console.log(`Log in as ${users[0].email} with password ${DEMO_PASSWORD}`);
  }
  await mongoose.disconnect();
}
