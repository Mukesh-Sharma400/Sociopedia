import express from "express";
import { login, register } from "../controllers/auth.js";
import { loginLimiter } from "../middleware/loginLimiter.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.post("/register", upload.single("picture"), register);
router.post("/login", loginLimiter, login);

export default router;
