import { ipKeyGenerator, rateLimit } from "express-rate-limit";

// Counted per address and account, so people who share an address don't lock
// each other out.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}|${String(req.body?.email).trim().toLowerCase()}`,
  message: { message: "Too many attempts. Please try again in 15 minutes." },
});
