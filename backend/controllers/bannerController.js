import mongoose from "mongoose";
import Banner from "../models/banner.js";
import { uploadImg } from "../config/cloudinary.js";

// Helper to upload image if needed
const processBannerImage = async (imageSrc) => {
  if (!imageSrc || typeof imageSrc !== "string") return "";

  // If already a hosted URL (Cloudinary or Unsplash or external CDN)
  if (imageSrc.startsWith("http://") || imageSrc.startsWith("https://")) {
    return imageSrc;
  }

  // If Base64 data URL
  if (imageSrc.startsWith("data:image/")) {
    try {
      const uploadRes = await uploadImg(imageSrc, { folder: "ecom/banners" });
      if (uploadRes?.secure_url) {
        return uploadRes.secure_url;
      }
    } catch (err) {
      console.warn("Cloudinary upload failed, using provided data URL:", err.message);
    }
    return imageSrc;
  }

  return imageSrc;
};

// GET all banners
export const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
    return res.status(200).json({
      message: "Banners retrieved successfully",
      data: banners,
    });
  } catch (error) {
    console.error("Error fetching banners:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// GET banner by id
export const getBannerById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid banner ID" });
    }
    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }
    return res.status(200).json({
      message: "Banner retrieved successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Error fetching banner by ID:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// POST create banner
export const createBanner = async (req, res) => {
  try {
    const { image, name, size, isActive, order } = req.body;

    if (!image) {
      return res.status(400).json({ message: "Banner image is required" });
    }

    const processedImageUrl = await processBannerImage(image);

    const newBanner = await Banner.create({
      image: processedImageUrl,
      name: name || "hero-banner.jpg",
      size: size || "",
      isActive: isActive !== undefined ? isActive : true,
      order: typeof order === "number" ? order : 0,
    });

    return res.status(201).json({
      message: "Banner uploaded successfully",
      data: newBanner,
    });
  } catch (error) {
    console.error("Error creating banner:", error);
    return res.status(500).json({ message: "Failed to upload banner" });
  }
};

// PUT update banner
export const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid banner ID" });
    }
    const { image, name, size, isActive, order } = req.body;

    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    if (image && image !== banner.image) {
      banner.image = await processBannerImage(image);
    }

    if (name !== undefined) banner.name = name;
    if (size !== undefined) banner.size = size;
    if (isActive !== undefined) banner.isActive = isActive;
    if (order !== undefined) banner.order = order;

    await banner.save();

    return res.status(200).json({
      message: "Banner updated successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Error updating banner:", error);
    return res.status(500).json({ message: "Failed to update banner" });
  }
};

// DELETE banner
export const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid banner ID" });
    }
    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    return res.status(200).json({
      message: "Banner deleted successfully",
      data: { id },
    });
  } catch (error) {
    console.error("Error deleting banner:", error);
    return res.status(500).json({ message: "Failed to delete banner" });
  }
};

