import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import friendRoutes from "./routes/friends.js";
import postRoutes from "./routes/posts.js";
import notificationRoutes from "./routes/notifications.js";
import messageRoutes from "./routes/messages.js";
import { verifyToken } from "./middleware/auth.js";
import { ASSETS_DIR } from "./middleware/upload.js";
import { errorHandler } from "./middleware/error.js";

const { MONGO_URL, JWT_SECRET, PORT = 6001 } = process.env;
if (!MONGO_URL || !JWT_SECRET) {
  console.error("MONGO_URL and JWT_SECRET must be set. See .env.example.");
  process.exit(1);
}

/* CONFIGURATIONS */
const app = express();
// Behind a host's proxy, the visitor's address is in a header.
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(morgan("common"));
app.use(cors());
app.use(express.json());
app.use("/assets", express.static(ASSETS_DIR));

/* ROUTES */
app.use("/auth", authRoutes);
app.use("/users", verifyToken, userRoutes);
app.use("/friends", verifyToken, friendRoutes);
app.use("/posts", verifyToken, postRoutes);
app.use("/notifications", verifyToken, notificationRoutes);
app.use("/messages", verifyToken, messageRoutes);
app.use((req, res) => res.status(404).json({ message: "Not found" }));
app.use(errorHandler);

/* MONGOOSE SETUP */
try {
  await mongoose.connect(MONGO_URL);
  app.listen(PORT, () => console.log(`Server Port: ${PORT}`));
} catch (error) {
  console.error(`${error} did not connect`);
  process.exit(1);
}
