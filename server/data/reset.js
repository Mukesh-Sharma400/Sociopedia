/* Deletes every account, post, comment, friend request, message and
   notification in the database, then adds the demo people and posts in
   data/index.js. It only shows what it would delete unless you add --yes.

     npm run reset            shows what would be deleted
     npm run reset -- --yes   deletes it and adds the demo data

   The demo people get long random passwords that are never shown, so nobody
   can log in as them and change their posts. Pictures that members uploaded
   stay in public/assets until you delete them. */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import FriendRequest from "../models/FriendRequest.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { posts, users } from "./index.js";
import { seed } from "./seed.js";

const models = { User, Post, Comment, FriendRequest, Message, Notification };

const counts = async () => {
  const parts = [];
  for (const [name, model] of Object.entries(models)) {
    parts.push(`${await model.countDocuments()} ${name}`);
  }
  return parts.join(", ");
};

if (!process.env.MONGO_URL) {
  console.error("Set MONGO_URL in server/.env first");
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URL);
const { host, name } = mongoose.connection;
console.log(`Database "${name}" on ${host}`);
console.log(`Now: ${await counts()}`);

if (!process.argv.includes("--yes")) {
  console.log(
    `\nWould delete all of them and add ${users.length} demo people and ${posts.length} posts.`
  );
  console.log("Nothing was changed. Add --yes to do it.");
} else {
  for (const model of Object.values(models)) await model.deleteMany({});
  await seed(() => randomBytes(24).toString("hex"));
  console.log(`\nDone: ${await counts()}`);
}
await mongoose.disconnect();
