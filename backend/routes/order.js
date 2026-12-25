import { Router } from "express";
import { authenticateUser, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  createOrder,
  cancelUserOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  getOrderStats,
} from "../controllers/orderController.js";

const router = Router();

router.use(authenticateUser);

// Admin order routes (must be before /:orderId)
router.get("/admin/all", authorizeRoles("admin"), getAllOrders);
router.get("/admin/stats", authorizeRoles("admin"), getOrderStats);
router.patch("/status", authorizeRoles("admin"), updateOrderStatus);

// User order routes
router.post("/", createOrder);
router.get("/", getUserOrders);
router.patch("/:orderId/cancel", cancelUserOrder);
router.get("/:orderId", getOrderById);

export default router;
