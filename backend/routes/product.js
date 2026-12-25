import { Router } from "express"
import { authenticateUser, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  createProductCategory,
  updateProductCategory,
  deleteCategory,
  getCategory,
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getAllSubCategory,
  getSubCategoryByCategoryId,
  createSubCategory,
  updateSubCategory,
  uploadImageHandler,
  getProductReview,
  getProductStats,
} from "../controllers/productController.js";

const router = Router();

router.post(
  "/upload",
  authenticateUser,
  authorizeRoles("admin"),
  uploadImageHandler
);

router.post(
  "/category",
  authenticateUser,
  authorizeRoles("admin"),
  createProductCategory
);

router.get(
  "/category",
  getCategory
);

router.put(
  "/category/:categoryId",
  authenticateUser,
  authorizeRoles("admin"),
  updateProductCategory
);

router.delete(
  "/category/:categoryId",
  authenticateUser,
  authorizeRoles("admin"),
  deleteCategory
);

router.get("/subcategory", getAllSubCategory);
router.get("/subcategory/:categoryId", getSubCategoryByCategoryId);

router.post("/subcategory", authenticateUser, authorizeRoles("admin"), createSubCategory);

router.put("/subcategory/:subcategoryId", authenticateUser, authorizeRoles("admin"), updateSubCategory);

router.post(
  "/",
  authenticateUser,
  authorizeRoles("admin"),
  createProduct
);

router.post(
  "/create",
  authenticateUser,
  authorizeRoles("admin"),
  createProduct
);

router.get(
  "/",
  getAllProducts
);

router.get(
  "/stats",
  authenticateUser,
  authorizeRoles("admin"),
  getProductStats
);

router.get(
  "/:productId/reviews",
  getProductReview
);

router.get(
  "/:productId",
  getProductById
);

router.put(
  "/:productId",
  authenticateUser,
  authorizeRoles("admin"),
  updateProduct
);

router.delete(
  "/:productId",
  authenticateUser,
  authorizeRoles("admin"),
  deleteProduct
);

export default router;
