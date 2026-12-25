import { Router } from "express";
import { authenticateUser } from "../middleware/authMiddleware.js";
import {
  registerUser,
  loginUser,
  logOutUser,
  sendOtp,
  verifyOTP,
  getUserProfile,
  markAsFavorite,
  getAllFavoriteProducts,
  updateProfile,
  addReview,
  requestPasswordReset,
  resetPassword,
  changePassword,
} from "../controllers/userController.js";

const router = Router();

// Public auth routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logOutUser);
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOTP);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

// Session check / profile routes
router.get("/me", authenticateUser, getUserProfile);
router.get("/profile", authenticateUser, getUserProfile);
router.put("/profile", authenticateUser, updateProfile);
router.post("/change-password", authenticateUser, changePassword);

// Product user actions
router.post("/favorite/:productId", authenticateUser, markAsFavorite);
router.get("/favorite", authenticateUser, getAllFavoriteProducts);
router.post("/review/:productId", authenticateUser, addReview);

export default router;
