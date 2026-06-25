import express from "express";
import { register, login, forgotPasswordOTP, verifyOTP, resetPassword, updateProfile } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// Profile Management
router.put("/profile", protect(), updateProfile);

// OTP Password Reset Routes
router.post("/forgot-password-otp", forgotPasswordOTP);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);

export default router;
