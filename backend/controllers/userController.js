import mongoose from "mongoose";
import User from "../models/user.js";
import Product from "../models/product.js"
import Review from "../models/review.js"
import Order from "../models/order.js"
import bcrypt from "bcryptjs";
import transporter from "../services/SMTP.js";
import generateOtp from "../utils/generateOtp.js";
import Otp from "../models/otp.js";
import { timingSafeEqual, createHash } from "node:crypto";

const registerUser = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phoneNo } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: cleanEmail });

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    if (existingUser) {
      if (existingUser.isEmailVerified) {
        return res.status(400).json({
          message: "User already exists with this email. Please sign in.",
        });
      }

      // Update existing unverified user
      existingUser.password = hashPassword;
      if (firstName) existingUser.firstName = firstName.trim();
      if (lastName) existingUser.lastName = lastName.trim();
      if (phoneNo) existingUser.phoneNo = phoneNo.trim();
      await existingUser.save();
    } else {
      await User.create({
        email: cleanEmail,
        password: hashPassword,
        firstName: firstName ? firstName.trim() : "",
        lastName: lastName ? lastName.trim() : "",
        phoneNo: phoneNo ? phoneNo.trim() : "",
        isEmailVerified: false,
      });
    }

    await Otp.deleteMany({ email: cleanEmail, purpose: "registration" });

    const { otp, hashOtp } = generateOtp();

    await Otp.create({
      email: cleanEmail,
      otpHash: hashOtp,
      purpose: "registration",
      attempts: 0,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: cleanEmail,
          subject: "Registration OTP",
          text: `Your OTP is ${otp}. It will expire in 5 minutes.`,
        });
      } catch (mailErr) {
        console.error("Failed to send email via SMTP:", mailErr.message);
      }
    } else {
      console.log(`[DEV OTP] OTP for registration (${cleanEmail}): ${otp}`);
    }

    return res.status(200).json({
      message: "OTP sent successfully to your email",
      devOtp: process.env.NODE_ENV !== "production" ? otp : undefined,
    });
  } catch (error) {
    console.error("registerUser error:", error.message);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required!" });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (user.isBan) {
      return res.status(403).json({ message: "Account has been suspended" });
    }
    if (!user.isEmailVerified) {
      return res.status(403).json({ message: "Email not verified" });
    }

    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).json({ message: "Failed to create session" });
      }

      req.session.userId = user._id.toString();
      req.session.role = user.role;
      req.session.save((saveError) => {
        if (saveError) {
          return res.status(500).json({ message: "Could not save session" });
        }

        return res.status(200).json({
          message: "Login successful",
          sessionID: req.sessionID,
          user: {
            id: user._id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            phoneNo: user.phoneNo,
            deliveryAddress: user.deliveryAddress || user.address,
            pincode: user.pincode,
            dateOfBirth: user.dateOfBirth,
            loyaltyPoints: user.loyaltyPoints ?? 0,
            isLoyaltyMember: !!user.isLoyaltyMember,
          },
        });
      });
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const logOutUser = async (req, res) => {
  try {
    if (!req.session) {
      return res.status(200).json({ message: "Logged out successfully" });
    }
    req.session.destroy((error) => {
      if (error) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.clearCookie("app.sid", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        path: "/",
      });
      return res.status(200).json({ message: "Logged out successfully" });
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Please provide email" });
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ message: "No account found with this email" });
    }
    if (user.isBan) {
      return res.status(403).json({ message: "Account has been suspended" });
    }
    if (user.isEmailVerified) {
      return res.status(400).json({ message: "Account is already verified. Please sign in." });
    }

    await Otp.deleteMany({ email: cleanEmail, purpose: "registration" });

    const { otp, hashOtp } = generateOtp();
    await Otp.create({
      email: cleanEmail,
      otpHash: hashOtp,
      purpose: "registration",
      attempts: 0,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: cleanEmail,
          subject: "Registration OTP",
          text: `Your OTP is ${otp}. It will expire in 5 minutes.`,
        });
      } catch (mailErr) {
        console.error("Failed to resend email via SMTP:", mailErr.message);
      }
    } else {
      console.log(`[DEV OTP] Resent OTP for ${cleanEmail}: ${otp}`);
    }

    return res.status(200).json({
      message: "OTP resent successfully",
      devOtp: process.env.NODE_ENV !== "production" ? otp : undefined,
    });
  } catch (error) {
    console.error("sendOtp error:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Please provide email and OTP code" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    const record = await Otp.findOne({
      email: cleanEmail,
      purpose: "registration",
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({ message: "Invalid or expired OTP. Please request a new one." });
    }

    if (record.attempts >= 5) {
      return res.status(400).json({ message: "Too many attempts. Please request a new OTP." });
    }

    const submittedHash = createHash("sha256").update(cleanOtp).digest("hex");

    const isMatch =
      submittedHash.length === record.otpHash.length &&
      timingSafeEqual(Buffer.from(submittedHash), Buffer.from(record.otpHash));

    if (!isMatch) {
      await Otp.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      return res.status(400).json({ message: "Invalid OTP code" });
    }

    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isEmailVerified = true;
    await user.save();

    await Otp.deleteMany({ email: cleanEmail, purpose: "registration" });

    // Establish session automatically
    req.session.regenerate((error) => {
      if (error) {
        return res.status(200).json({
          message: "OTP verified successfully. Please sign in.",
        });
      }

      req.session.userId = user._id.toString();
      req.session.role = user.role;
      req.session.save(() => {
        return res.status(200).json({
          message: "Account verified and signed in successfully!",
          user: {
            id: user._id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            phoneNo: user.phoneNo,
            deliveryAddress: user.deliveryAddress || user.address,
            pincode: user.pincode,
            dateOfBirth: user.dateOfBirth,
            loyaltyPoints: user.loyaltyPoints ?? 0,
            isLoyaltyMember: !!user.isLoyaltyMember,
          },
        });
      });
    });

  } catch (error) {
    console.error("verifyOTP error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { firstName, lastName, email, phoneNo, dateOfBirth, deliveryAddress, address, pincode } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (firstName !== undefined) user.firstName = String(firstName).trim();
    if (lastName !== undefined) user.lastName = String(lastName).trim();
    if (phoneNo !== undefined) user.phoneNo = String(phoneNo).trim();
    if (dateOfBirth) user.dateOfBirth = dateOfBirth;
    const finalAddress = deliveryAddress !== undefined ? deliveryAddress : address;
    if (finalAddress !== undefined) {
      user.deliveryAddress = String(finalAddress).trim();
      user.address = String(finalAddress).trim();
    }
    if (pincode !== undefined) user.pincode = String(pincode).trim();

    await user.save();

    return res.status(200).json({ message: "Profile updated successfully", user });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getUserProfile = async (req, res) => {
  try {

    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.findById(userId).select("-password -__v -countryCode");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User profile fetched successfully", user });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
}

const markAsFavorite = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const product = await Product.findOne({ _id: productId, isDelete: false });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let isFavorite = false;
    if (user.favoriteProducts.some((id) => id.toString() === productId)) {
      user.favoriteProducts.pull(productId);
      isFavorite = false;
    } else {
      user.favoriteProducts.push(productId);
      isFavorite = true;
    }

    await user.save();

    return res.status(200).json({
      message: isFavorite ? "Product added to favorites" : "Product removed from favorites",
      isFavorite,
      favoriteProducts: user.favoriteProducts,
      user,
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getAllFavoriteProducts = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit, page } = req.query;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (!userId) {
      return res.status(404).json({ message: "User not found" })
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 50);
    const skip = (pageNum - 1) * limitNum;

    const user = await User.findById(userId).populate({
      path: "favoriteProducts",
      select: "name sellingPrice mrpPrice stock images slug ratings numReviews category subcategory",
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const favorites = (user.favoriteProducts || []).filter((p) => p && !p.isDelete);
    const paginated = favorites.slice(skip, skip + limitNum);

    return res.status(200).json({
      message: "Favorite products fetched successfully",
      data: paginated,
      user,
      pagination: {
        totalProducts: favorites.length,
        currentPage: pageNum,
        limit: limitNum,
        hasMore: skip + paginated.length < favorites.length,
      },
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
}

const addReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid user ID or product ID" });
    }

    if (!rating || !comment) {
      return res.status(400).json({ message: "Please provide rating and comment" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const existingReview = await Review.findOne({ user: userId, product: productId, isDelete: false });
    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this product" });
    }

    const hasPurchased = await Order.exists({
      userId,
      "items.productId": productId,
      status: "delivered",
    });

    const fullName = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() || req.user.email?.split("@")[0] || "Customer";

    const review = await Review.create({
      product: productId,
      user: userId,
      name: fullName,
      rating: Number(rating),
      comment: String(comment).trim(),
      isVerifiedPurchase: !!hasPurchased,
    });

    // Update product aggregate rating
    const stats = await Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId), isDelete: false } },
      { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    if (!stats.length) {
      await Product.findByIdAndUpdate(productId, { $addToSet: { reviews: review._id } });
    } else {
      await Product.findByIdAndUpdate(productId, {
        ratings: Math.round(stats[0].avgRating * 10) / 10,
        numReviews: stats[0].count,
        $addToSet: { reviews: review._id },
      });
    }

    return res.status(201).json({ message: "Review posted successfully", review });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
}

const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(200).json({ message: "If an account exists for this email, a reset code has been sent." });
    }

    await Otp.deleteMany({ email: cleanEmail, purpose: "reset-password" });
    const { otp, hashOtp } = generateOtp();
    await Otp.create({
      email: cleanEmail,
      otpHash: hashOtp,
      purpose: "reset-password",
      attempts: 0,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: cleanEmail,
          subject: "Password Reset Code",
          text: `Your password reset code is ${otp}. It will expire in 10 minutes.`,
        });
      } catch (mailErr) {
        console.error("Failed to send password reset email:", mailErr.message);
      }
    } else {
      console.log(`[DEV OTP] Password reset OTP (${cleanEmail}): ${otp}`);
    }

    return res.status(200).json({
      message: "Reset code sent to your email.",
      devOtp: process.env.NODE_ENV !== "production" ? otp : undefined,
    });
  } catch (error) {
    console.error("requestPasswordReset error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, code, and new password are required" });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const record = await Otp.findOne({ email: cleanEmail, purpose: "reset-password" });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ message: "Invalid or expired reset code" });
    }
    if (record.attempts >= 5) {
      await Otp.deleteMany({ email: cleanEmail, purpose: "reset-password" });
      return res.status(429).json({ message: "Too many failed attempts. Please request a new reset code." });
    }

    const hashedInput = createHash("sha256").update(String(otp).trim()).digest("hex");
    const isMatch =
      hashedInput.length === record.otpHash.length &&
      timingSafeEqual(Buffer.from(hashedInput), Buffer.from(record.otpHash));

    if (!isMatch) {
      await Otp.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      return res.status(400).json({ message: "Invalid reset code" });
    }

    const user = await User.findOne({ email: cleanEmail }).select("+password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(String(newPassword), salt);
    await user.save();
    await Otp.deleteMany({ email: cleanEmail, purpose: "reset-password" });

    return res.status(200).json({ message: "Password updated successfully. Please sign in." });
  } catch (error) {
    console.error("resetPassword error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required" });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await bcrypt.compare(String(currentPassword), user.password))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(String(newPassword), salt);
    await user.save();

    return res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("changePassword error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export {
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
};



