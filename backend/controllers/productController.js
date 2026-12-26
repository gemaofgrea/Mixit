import mongoose from "mongoose";
import Product from "../models/product.js";
import { Category } from "../models/category.js";
import { SubCategory } from "../models/category.js";
import Review from "../models/review.js";
import { uploadImg } from "../config/cloudinary.js";

const escapeRegex = (str) => String(str).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const processImages = async (imageList, folder = "ecom/products") => {
  if (!Array.isArray(imageList)) return [];
  return await Promise.all(
    imageList.map(async (img) => {
      if (typeof img === "string") {
        if (img.startsWith("blob:")) {
          throw new Error("Invalid image format: browser blob URLs cannot be uploaded to Cloudinary. Send base64 or a valid image URL.");
        }
        if (!img.includes("res.cloudinary.com")) {
          const uploadResult = await uploadImg(img, { folder });
          return uploadResult.secure_url;
        }
      }
      return img;
    })
  );
};

const createProduct = async (req, res) => {
  try {
    const { name, slug, description, sellingPrice, mrpPrice, category, subcategory, stock, images, colors, sizes } = req.body;

    if (!name || !description || sellingPrice == null || !category || stock == null || mrpPrice == null) {
      return res.status(400).json({ message: "Please provide all required product details" });
    }

    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ message: "Please provide at least one product image" });
    }

    if (sellingPrice <= 0 || stock < 0 || mrpPrice <= 0) {
      return res.status(400).json({ message: "Price must be > 0 and stock cannot be negative" });
    }
    if (sellingPrice > mrpPrice) {
      return res.status(400).json({ message: "Selling price must be less than or equal to mrp price" });
    }

    // Resolve category ID if category is name or slug
    let categoryId = category;
    if (!mongoose.Types.ObjectId.isValid(category)) {
      const foundCategory = await Category.findOne({
        $or: [{ name: category }, { slug: category }],
      });
      if (!foundCategory) {
        return res.status(400).json({ message: "Invalid category" });
      }
      categoryId = foundCategory._id;
    }

    // Resolve subcategory ID (optional fallback to first subcategory in category)
    let subcategoryId = subcategory;
    if (subcategoryId && !mongoose.Types.ObjectId.isValid(subcategoryId)) {
      const foundSub = await SubCategory.findOne({
        name: { $regex: `^${escapeRegex(subcategoryId)}$`, $options: "i" },
        categoryId,
      });
      subcategoryId = foundSub?._id;
    }
    if (!subcategoryId) {
      const firstSub = await SubCategory.findOne({ categoryId, isDelete: false });
      if (firstSub) {
        subcategoryId = firstSub._id;
      } else {
        const autoSub = await SubCategory.create({ name: "General", categoryId });
        subcategoryId = autoSub._id;
      }
    }

    const productSlug =
      slug ||
      (name ? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") : `prod-${Date.now()}`);

    const uploadedImages = await processImages(images, "ecom/products");

    const product = await Product.create({
      name,
      slug: productSlug,
      description,
      sellingPrice,
      mrpPrice,
      category: categoryId,
      subcategory: subcategoryId,
      stock,
      images: uploadedImages,
      colors: colors || [],
      sizes: sizes || [],
    });

    return res.status(201).json({ message: "Product created successfully", product });
  } catch (error) {
    console.error("Error creating product:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { name, description, sellingPrice, mrpPrice, category, subcategory, stock, images, colors, sizes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    if (sellingPrice != null && sellingPrice <= 0) {
      return res.status(400).json({ message: "Selling Price must be greater than 0" });
    }

    if (mrpPrice != null && mrpPrice <= 0) {
      return res.status(400).json({ message: "MRP Price must be greater than 0" });
    }

    if (stock != null && stock < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    if (images != null && (!Array.isArray(images) || images.length === 0)) {
      return res.status(400).json({ message: "Images must be a non-empty array" });
    }

    const product = await Product.findById(productId);
    if (!product || (product.isDelete && req.user?.role !== "admin")) {
      return res.status(404).json({ message: "Product not found" });
    }

    const nextSelling = sellingPrice !== undefined ? sellingPrice : product.sellingPrice;
    const nextMrp = mrpPrice !== undefined ? mrpPrice : product.mrpPrice;
    if (nextSelling > nextMrp) {
      return res.status(400).json({ message: "Selling price must be less than or equal to mrp price" });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (sellingPrice !== undefined) product.sellingPrice = sellingPrice;
    if (mrpPrice !== undefined) product.mrpPrice = mrpPrice;
    if (category !== undefined) product.category = category;
    if (subcategory !== undefined && mongoose.Types.ObjectId.isValid(subcategory)) {
      product.subcategory = subcategory;
    }
    if (stock !== undefined) product.stock = stock;
    if (images !== undefined) {
      product.images = await processImages(images, "ecom/products");
    }
    if (colors !== undefined) product.colors = colors;
    if (sizes !== undefined) product.sizes = sizes;

    await product.save();

    return res.status(200).json({ message: "Product updated successfully", product });
  } catch (error) {
    console.error("Error updating product:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { isDelete: true },
      { new: true }
    );

    if (!product || (product.isDelete && req.user?.role !== "admin")) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ message: "Product deleted successfully", product });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getProductStats = async (req, res) => {
  try {
    const [statsResult, totalCategories] = await Promise.all([
      Product.aggregate([
        { $match: { isDelete: false } },
        {
          $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            totalStock: { $sum: "$stock" },
            outOfStock: {
              $sum: { $cond: [{ $lte: ["$stock", 0] }, 1, 0] },
            },
          },
        },
      ]),
      Category.countDocuments({ isDelete: false }),
    ]);

    const { totalProducts = 0, totalStock = 0, outOfStock = 0 } = statsResult[0] || {};

    return res.status(200).json({
      message: "Product stats fetched successfully",
      data: {
        totalProducts,
        totalStock,
        totalCategories,
        outOfStock,
      },
    });
  } catch (error) {
    console.error("Error fetching product stats:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const {
      name,
      id,
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      inStock,
      limit,
      page,
      sort,
    } = req.query;

    const query = {};

    if (req.user?.role !== "admin") {
      query.isDelete = false;
    }

    if (id) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }
      query._id = id;
    }

    if (name) {
      const escapedName = name.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      query.name = { $regex: escapedName, $options: "i" };
    }

    if (category) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({
          $or: [
            { slug: category },
            { name: { $regex: `^${escapeRegex(category)}$`, $options: "i" } },
          ],
        });
        if (catDoc) {
          query.category = catDoc._id;
        } else {
          return res.status(200).json({
            message: "Products fetched successfully",
            data: [],
            pagination: { total_items: 0, total_pages: 0, current_page: 1, limit: 10, has_more: false },
          });
        }
      }
    }

    if (subcategory) {
      if (mongoose.Types.ObjectId.isValid(subcategory)) {
        query.subcategory = subcategory;
      } else {
        const subDoc = await SubCategory.findOne({
          name: { $regex: `^${escapeRegex(subcategory)}$`, $options: "i" },
        });
        if (subDoc) {
          query.subcategory = subDoc._id;
        } else {
          return res.status(200).json({
            message: "Products fetched successfully",
            data: [],
            pagination: { total_items: 0, total_pages: 0, current_page: 1, limit: 10, has_more: false },
          });
        }
      }
    }

    if (brand) {
      const escapedBrand = brand.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      query.brand = { $regex: escapedBrand, $options: "i" };
    }

    if (minPrice != null || maxPrice != null) {
      query.sellingPrice = {};
      if (minPrice != null && !isNaN(minPrice)) query.sellingPrice.$gte = Number(minPrice);
      if (maxPrice != null && !isNaN(maxPrice)) query.sellingPrice.$lte = Number(maxPrice);
    }

    if (inStock === "true") {
      query.stock = { $gt: 0 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    // Sorting logic
    let sortOption = { createdAt: -1 };
    if (sort === "price-low" || sort === "Price: Low to High") {
      sortOption = { sellingPrice: 1 };
    } else if (sort === "price-high" || sort === "Price: High to Low") {
      sortOption = { sellingPrice: -1 };
    } else if (sort === "newest" || sort === "Newest") {
      sortOption = { createdAt: -1 };
    } else if (sort === "rating" || sort === "Rating") {
      sortOption = { ratings: -1 };
    }

    const [products, totalProducts] = await Promise.all([
      Product.find(query)
        .populate("category", "name slug img_url")
        .populate("subcategory", "name")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalProducts / limitNum) || 1;

    return res.status(200).json({
      message: "Products fetched successfully",
      data: products,
      pagination: {
        total_items: totalProducts,
        total_pages: totalPages,
        current_page: pageNum,
        limit: limitNum,
        has_more: pageNum < totalPages,
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getProductById = async (req, res) => {
  try {
    const { productId } = req.params;

    let product = null;

    if (mongoose.Types.ObjectId.isValid(productId)) {
      product = await Product.findById(productId)
        .populate("category", "name slug img_url")
        .populate("subcategory", "name")
        .lean();
    }

    if (!product) {
      product = await Product.findOne({ slug: productId })
        .populate("category", "name slug img_url")
        .populate("subcategory", "name")
        .lean();
    }

    if (!product || (product.isDelete && req.user?.role !== "admin")) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({
      message: "Product fetched successfully",
      product,
      data: product,
    });
  } catch (error) {
    console.error("Error fetching product by ID:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getProductReview = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const { page = 1, limit = 10, sort = "recent", rating } = req.query;

    const query = { product: productId, isDelete: false };

    if (rating) query.rating = Number(rating);

    const sortOptions = {
      recent: { createdAt: -1 },
      highest: { rating: -1, createdAt: -1 },
      lowest: { rating: 1, createdAt: -1 },
    };

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);


    const [reviews, total] = await Promise.all([
      Review.find(query)
        .sort(sortOptions[sort] || sortOptions.recent)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Review.countDocuments(query),
    ]);

    return res.status(200).json({
      reviews,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        hasMore: skip + reviews.length < total,
      },
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
}

const createProductCategory = async (req, res) => {
  try {
    const { name, description, slug, img_url } = req.body;

    if (!name || !description || !slug || !img_url) {
      return res.status(400).json({ message: "Please provide name, description, slug, and image URL" })
    }

    if (await Category.exists({ slug })) {
      return res.status(400).json({ message: "Category already exists" })
    }

    let finalImgUrl = img_url;
    if (img_url && typeof img_url === "string") {
      if (img_url.startsWith("blob:")) {
        return res.status(400).json({ message: "Invalid image format: browser blob URLs cannot be uploaded. Please re-select the image file." });
      }
      if (!img_url.includes("res.cloudinary.com")) {
        const uploadRes = await uploadImg(img_url, { folder: "ecom/categories" });
        finalImgUrl = uploadRes.secure_url;
      }
    }

    const category = await Category.create({ name, description, slug, img_url: finalImgUrl });


    return res.status(201).json({ message: "Category created successfully", category })
  } catch (error) {
    console.error("Error creating category:", error);
    return res.status(500).json({ message: "Internal server error" })
  }
}

const updateProductCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, description, slug, img_url } = req.body;

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    if (!name && !description && !slug && !img_url) {
      return res.status(400).json({ message: "Please provide at least one field to update" });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (slug && slug !== category.slug) {
      const slugExists = await Category.exists({ slug, _id: { $ne: categoryId } });
      if (slugExists) {
        return res.status(400).json({ message: "Category with this slug already exists" });
      }
    }

    category.name = name || category.name;
    category.description = description || category.description;
    category.slug = slug || category.slug;
    if (img_url !== undefined) {
      if (typeof img_url === "string") {
        if (img_url.startsWith("blob:")) {
          return res.status(400).json({ message: "Invalid image format: browser blob URLs cannot be uploaded. Please re-select the image file." });
        }
        if (!img_url.includes("res.cloudinary.com")) {
          const uploadRes = await uploadImg(img_url, { folder: "ecom/categories" });
          category.img_url = uploadRes.secure_url;
        } else {
          category.img_url = img_url;
        }
      }
    }

    await category.save();

    return res.status(200).json({ message: "Category updated successfully", category });
  } catch (error) {
    console.error("Error updating category:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const updateSubCategory = async (req, res) => {
  try {
    const { subcategoryId } = req.params;
    const { name } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        message: "Please provide subcategory name",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(subcategoryId)) {
      return res.status(400).json({
        message: "Invalid subcategory ID",
      });
    }

    const data = await SubCategory.findByIdAndUpdate(
      subcategoryId,
      { name: name.trim() },
      { new: true, runValidators: true }
    );

    if (!data) {
      return res.status(404).json({
        message: "Subcategory not found",
      });
    }

    return res.status(200).json({
      message: "Subcategory updated successfully",
      data,
    });

  } catch (error) {
    console.error("Error updating subcategory:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const createSubCategory = async (req, res) => {
  try {
    const { name, categoryId } = req.body;

    if (!name?.trim() || !categoryId) {
      return res.status(400).json({
        message: "Please provide subcategory name and category ID",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await Category.findOne({
      _id: categoryId,
      isDelete: false,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    const data = await SubCategory.create({
      name: name.trim(),
      categoryId,
    });

    return res.status(201).json({
      message: "Subcategory created successfully",
      data,
    });

  } catch (error) {
    console.error("Error creating subcategory:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getAllSubCategory = async (req, res) => {
  try {
    const { categoryId } = req.query;
    const query = { isDelete: false };

    if (categoryId) {
      if (mongoose.Types.ObjectId.isValid(categoryId)) {
        query.categoryId = categoryId;
      } else {
        const cat = await Category.findOne({
          $or: [
            { slug: categoryId },
            { name: { $regex: `^${escapeRegex(categoryId)}$`, $options: "i" } },
          ],
        });
        if (cat) {
          query.categoryId = cat._id;
        } else {
          return res.status(200).json({
            success: true,
            message: "No subcategory found!",
            data: [],
          });
        }
      }
    }

    const subcategories = await SubCategory.find(query).populate("categoryId", "name slug");

    return res.status(200).json({
      success: true,
      message: subcategories.length
        ? "Subcategories fetched successfully"
        : "No subcategory found!",
      data: subcategories,
    });

  } catch (error) {
    console.error("Error fetching subcategories:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getSubCategoryByCategoryId = async (req, res) => {
  try {
    const { categoryId } = req.params;

    let targetCatId = categoryId;
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      const cat = await Category.findOne({
        $or: [
          { slug: categoryId },
          { name: { $regex: `^${escapeRegex(categoryId)}$`, $options: "i" } },
        ],
      });
      if (cat) {
        targetCatId = cat._id;
      } else {
        return res.status(200).json({
          message: "No category found",
          data: [],
        });
      }
    }

    const data = await SubCategory.find({
      categoryId: targetCatId,
      isDelete: false,
    });

    return res.status(200).json({
      message: "Subcategories fetched successfully",
      data,
    });

  } catch (error) {
    console.error("Error fetching subcategories by category:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getCategory = async (req, res) => {
  try {
    const { name, limit, page } = req.query;

    const query = {}

    if (req.user?.role !== "admin") {
      query.isDelete = false;
    }

    if (name) {
      query.name = { $regex: escapeRegex(name), $options: 'i' };
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [category, totalCategory] = await Promise.all([Category.find(query).skip(skip).limit(limitNum), Category.countDocuments(query)]);

    return res.status(200).json({
      message: "Categorys fetched successfully", data: category,
      pagination: {
        total_items: totalCategory,
        current_prage: pageNum,
        current_page: pageNum,
        limit: limitNum,
        has_more: skip + category.length < totalCategory,
      }
    })

  } catch (error) {
    console.error("Error fetching category:", error);
    return res.status(500).json({ message: "Internal server error" })
  }
}

const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID" })
    }

    const category = await Category.findByIdAndUpdate(categoryId, { isDelete: true }, { new: true });

    if (!category) {
      return res.status(404).json({ message: "Category not found" })
    }

    return res.status(200).json({ message: "Category deleted successfully", category })

  } catch (error) {
    console.error({ message: "Internal server error" });
    return res.status(500).json({ message: "Internal server error" });
  }
};


const uploadImageHandler = async (req, res) => {
  try {
    const { image, folder = "ecom/products" } = req.body;
    if (!image) {
      return res.status(400).json({ message: "Please provide an image" });
    }
    const result = await uploadImg(image, { folder });
    return res.status(200).json({
      message: "Image uploaded successfully",
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    console.error("Error in uploadImageHandler:", error);
    return res.status(500).json({ message: error.message || "Failed to upload image" });
  }
};

export {
  createProduct,
  updateProduct,
  deleteProduct,
  getProductStats,
  getAllProducts,
  getProductById,
  createProductCategory,
  updateProductCategory,
  getCategory,
  deleteCategory,
  getAllSubCategory,
  getSubCategoryByCategoryId,
  updateSubCategory,
  createSubCategory,
  getProductReview,
  uploadImageHandler
};
