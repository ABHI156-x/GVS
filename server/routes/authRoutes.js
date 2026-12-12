
import express from "express";

import {login,refreshAccessToken,logout,getCurrentUser,changePassword} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { loginLimiter } from "../middleware/rateLimiters.js";
import { loginSchema } from "../validators/authValidator.js";
const router = express.Router();

router.post("/login",loginLimiter,validateRequest(loginSchema),login);
router.post("/refresh", refreshAccessToken);

router.post("/logout",  logout);

router.get("/me", protect, getCurrentUser);
router.get("/me", protect, getCurrentUser);
router.post("/change-password",protect,loginLimiter,changePassword);
export default router;
