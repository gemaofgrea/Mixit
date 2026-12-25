import { Router } from "express";
import { authenticateUser, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  getAllBanners,
  getBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
} from "../controllers/bannerController.js";

const router = Router();

router.get("/", getAllBanners);
router.get("/:id", getBannerById);
router.post("/", authenticateUser, authorizeRoles("admin"), createBanner);
router.put("/:id", authenticateUser, authorizeRoles("admin"), updateBanner);
router.delete("/:id", authenticateUser, authorizeRoles("admin"), deleteBanner);

export default router;
