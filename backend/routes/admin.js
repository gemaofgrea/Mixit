import { Router } from "express";
import { authenticateUser, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  markIsBan,
  getAllUsers,
  login,
  logout,
  getMe,
  getDashboardStats,
  getAllReviewsAdmin,
  deleteReviewAdmin,
} from "../controllers/adminController.js";

const router = Router();

router.post("/login", login);
router.get("/me", authenticateUser, authorizeRoles("admin"), getMe);
router.get("/getme", authenticateUser, authorizeRoles("admin"), getMe);
router.post("/logout", authenticateUser, authorizeRoles("admin"), logout);
router.get("/dashboard", authenticateUser, authorizeRoles("admin"), getDashboardStats);
router.get("/users", authenticateUser, authorizeRoles("admin"), getAllUsers);
router.put("/users/:userId", authenticateUser, authorizeRoles("admin"), markIsBan);
router.get("/reviews", authenticateUser, authorizeRoles("admin"), getAllReviewsAdmin);
router.delete("/reviews/:reviewId", authenticateUser, authorizeRoles("admin"), deleteReviewAdmin);

export default router;
