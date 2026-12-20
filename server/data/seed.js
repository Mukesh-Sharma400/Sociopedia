/* Fills an empty database with demo data. Run with: npm run seed */
import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/User.js";
import Post from "../models/Post.js";
import { users, posts } from "./index.js";

const DEMO_PASSWORD = "demo1234";

await mongoose.connect(process.env.MONGO_URL);
if (await User.exists({})) {
  console.error("The database already has users, so nothing was added.");
  process.exitCode = 1;
} else {
  const password = await bcrypt.hash(DEMO_PASSWORD, 10);
  await User.insertMany(users.map((user) => ({ ...user, password })));
  await Post.insertMany(posts);
  console.log(`Log in as ${users[0].email} with password ${DEMO_PASSWORD}`);
}
await mongoose.disconnect();
