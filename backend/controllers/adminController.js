import mongoose from "mongoose";
import User from "../models/user.js";
import Order from "../models/order.js";
import Product from "../models/product.js";
import Review from "../models/review.js";
import bcrypt from "bcryptjs";
import { calculateTrend } from "../utils/calculateTrend.js";
import { sessionCookieOptions } from "../config/session.js";

const escapeRegex = (str) => String(str).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), role: "admin" }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.isBan) {
      return res.status(403).json({ message: "Account is suspended" });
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
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
          },
        });
      });
    });
  } catch (error) {
    console.error("Admin login error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const logout = async (req, res) => {
  try {
    req.session.destroy((error) => {
      if (error) {
        return res.status(500).json({ message: "Logout failed" })
      }
      res.clearCookie("app.sid", sessionCookieOptions);
      return res.status(200).json({ message: "Logged out successfully" })
    })
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

const markIsBan = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isBan = !user.isBan;
    await user.save();

    return res.status(200).json({
      message: "User ban status toggled successfully",
      user,
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { firstName, lastName, search, id, limit, page, sort } = req.query;

    const query = {};

    if (id) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      query._id = id;
    }

    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      query.$or = [
        { firstName: { $regex: escaped, $options: "i" } },
        { lastName: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
      ];
    }

    if (firstName) {
      query.firstName = { $regex: escapeRegex(firstName), $options: "i" };
    }

    if (lastName) {
      query.lastName = { $regex: escapeRegex(lastName), $options: "i" };
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);
    const skip = (pageNum - 1) * limitNum;
    const allowedSorts = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      name: { firstName: 1 },
      points: { loyaltyPoints: -1 },
    };
    const sortOption = allowedSorts[sort] || { createdAt: -1 };

    const [users, totalUsers] = await Promise.all([
      User.find(query)
        .select("-password -__v -countryCode -dateOfBirth")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(query),
    ]);

    return res.status(200).json({
      message: "Users list fetched successfully",
      users,
      pagination: {
        totalUsers,
        currentPage: pageNum,
        limit: limitNum,
        hasMore: skip + users.length < totalUsers,
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getMe = async (req, res) => {
  try {
    const user = req.user;
    return res.status(200).json({
      message: "Session verified successfully",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("GetMe error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const range = String(req.query?.range || "6m");
    const monthsCount = range === "12m" ? 12 : range === "3m" ? 3 : 6;
    const curStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    const seriesStart = new Date(now.getFullYear(), now.getMonth() - (monthsCount - 1), 1);

    const [
      allOrdersAgg,
      curMonthAgg,
      prevMonthAgg,
      totalCustomers,
      monthlySeries,
      recentOrders,
      topProducts,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, revenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" }, createdAt: { $gte: curStart } } },
        { $group: { _id: null, revenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" }, createdAt: { $gte: prevStart, $lte: prevEnd } } },
        { $group: { _id: null, revenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
      ]),
      User.countDocuments({ role: "user", isBan: false }),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" }, createdAt: { $gte: seriesStart } } },
        {
          $group: {
            _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
            revenue: { $sum: "$amount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(6).select("_id recipient amount status createdAt items").lean(),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.name" },
            image: { $first: "$items.image" },
            unitsSold: { $sum: "$items.quantity" },
            revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const totals = allOrdersAgg[0] || { revenue: 0, orders: 0 };
    const cur = curMonthAgg[0] || { revenue: 0, orders: 0 };
    const prev = prevMonthAgg[0] || { revenue: 0, orders: 0 };

    const aov = totals.orders > 0 ? totals.revenue / totals.orders : 0;
    const prevAov = prev.orders > 0 ? prev.revenue / prev.orders : 0;
    const curAov = cur.orders > 0 ? cur.revenue / cur.orders : 0;

    // Enrich top products with current stock
    const topIds = topProducts.map((p) => p._id).filter((id) => mongoose.Types.ObjectId.isValid(id));
    const stockDocs = await Product.find({ _id: { $in: topIds } }).select("_id name stock images sellingPrice").lean();
    const stockMap = new Map(stockDocs.map((d) => [d._id.toString(), d]));

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const chartMap = new Map(
      monthlySeries.map((m) => [`${m._id.year}-${m._id.month}`, { revenue: Math.round(m.revenue * 100) / 100, orders: m.orders }])
    );
    const revenueChart = [];
    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const entry = chartMap.get(key) || { revenue: 0, orders: 0 };
      revenueChart.push({
        month: monthNames[d.getMonth()],
        revenue: entry.revenue,
        orders: entry.orders,
      });
    }

    return res.status(200).json({
      message: "Dashboard stats fetched successfully",
      data: {
        stats: {
          totalRevenue: Math.round(totals.revenue * 100) / 100,
          revenueTrend: calculateTrend(cur.revenue, prev.revenue),
          totalOrders: totals.orders,
          ordersTrend: calculateTrend(cur.orders, prev.orders),
          averageOrderValue: Math.round(aov * 100) / 100,
          aovTrend: calculateTrend(curAov, prevAov),
          activeCustomers: totalCustomers,
        },
        revenueChart,
        recentOrders,
        topProducts: topProducts.map((p) => {
          const doc = stockMap.get(String(p._id));
          return {
            _id: p._id,
            name: doc?.name || p.name || "Product",
            image: doc?.images?.[0] || p.image || "",
            price: doc?.sellingPrice || 0,
            stock: doc?.stock ?? 0,
            unitsSold: p.unitsSold,
            revenue: Math.round(p.revenue * 100) / 100,
          };
        }),
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getAllReviewsAdmin = async (req, res) => {
  try {
    const reviews = await Review.find({ isDelete: false })
      .populate("product", "name slug images")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ data: reviews });
  } catch (error) {
    console.error("Admin reviews fetch error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const deleteReviewAdmin = async (req, res) => {
  try {
    const { reviewId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({ message: "Invalid review ID" });
    }
    const review = await Review.findByIdAndUpdate(reviewId, { isDelete: true }, { new: true });
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    // Recompute product rating
    if (review.product) {
      const stats = await Review.aggregate([
        { $match: { product: review.product, isDelete: false } },
        { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
      ]);
      await Product.findByIdAndUpdate(review.product, {
        ratings: stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0,
        numReviews: stats[0]?.count || 0,
        $pull: { reviews: review._id },
      });
    }
    return res.status(200).json({ message: "Review removed successfully" });
  } catch (error) {
    console.error("Admin review delete error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const adjustUserLoyalty = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    const { delta, setPoints, isLoyaltyMember } = req.body || {};
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (setPoints !== undefined && Number.isFinite(Number(setPoints))) {
      user.loyaltyPoints = Math.max(0, Math.floor(Number(setPoints)));
    } else if (delta !== undefined && Number.isFinite(Number(delta))) {
      user.loyaltyPoints = Math.max(0, Math.floor((user.loyaltyPoints || 0) + Number(delta)));
    }
    if (isLoyaltyMember !== undefined) {
      user.isLoyaltyMember = Boolean(isLoyaltyMember);
    }
    await user.save();
    return res.status(200).json({ message: "Loyalty updated", user });
  } catch (error) {
    console.error("Adjust loyalty error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getUserOrdersAdmin = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("_id amount status items createdAt trackingNumber courier")
      .lean();
    return res.status(200).json({ data: orders });
  } catch (error) {
    console.error("Admin user orders error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const replyReviewAdmin = async (req, res) => {
  try {
    const { reviewId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({ message: "Invalid review ID" });
    }
    const adminReply = String(req.body?.reply || "").trim();
    if (!adminReply) {
      return res.status(400).json({ message: "Reply message is required" });
    }
    const review = await Review.findByIdAndUpdate(
      reviewId,
      { adminReply, adminRepliedAt: new Date() },
      { new: true }
    ).populate("product", "name slug images");
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    return res.status(200).json({ message: "Reply posted", data: review });
  } catch (error) {
    console.error("Admin review reply error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export {
  markIsBan,
  getAllUsers,
  adjustUserLoyalty,
  getUserOrdersAdmin,
  login,
  logout,
  getMe,
  getDashboardStats,
  getAllReviewsAdmin,
  replyReviewAdmin,
  deleteReviewAdmin,
};