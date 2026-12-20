import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { discardUpload } from "../middleware/upload.js";

const MIN_PASSWORD_LENGTH = 5;

/* REGISTER USER */
export const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, location, occupation } =
      req.body ?? {};

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
      await discardUpload(req);
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      });
    }

    const savedUser = await User.create({
      firstName,
      lastName,
      email,
      password: await bcrypt.hash(password, 10),
      picturePath: req.file?.filename,
      location,
      occupation,
      viewedProfile: Math.floor(Math.random() * 10000),
      impressions: Math.floor(Math.random() * 10000),
    });
    res.status(201).json(savedUser);
  } catch (err) {
    if (err.code === 11000) {
      await discardUpload(req);
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }
    next(err);
  }
};

/* LOGGING IN */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    // Anything but strings could be used to inject a MongoDB query.
    if (typeof email !== "string" || typeof password !== "string") {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    // The raw collection skips the schema's lowercasing, so accounts created before emails
    // were lowercased can still log in.
    const address = email.trim();
    const user = await User.collection.findOne({
      email: { $in: [address, address.toLowerCase()] },
    });
    const isMatch = user && (await bcrypt.compare(password, user.password));
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.status(200).json({ token, user: User.hydrate(user) });
  } catch (err) {
    next(err);
  }
};
