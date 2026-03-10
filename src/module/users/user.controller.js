import { Router } from "express";
import { checkAuth, checkRole } from "../../middleware/auth.js";
import { register, login, getProfile, deleteUser } from "./user.service.js";
import rateLimit from "express-rate-limit";

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 2, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
  message: { error: "Too many requests try again in 15 minutes" },
});

router.post("/register", register);
router.post("/login", limiter, login);
router.get("/profile", checkAuth, getProfile);
router.delete("/:id", checkAuth, checkRole("admin"), deleteUser);

export default router;
