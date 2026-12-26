import mongoose from "mongoose";
import Order from "../models/order.js";
import Product from "../models/product.js";
import User from "../models/user.js";
import { StoreSetting } from "../models/submission.js";
import PromoCode from "../models/promoCode.js";
import { calculateTrend } from "../utils/calculateTrend.js";

const DEFAULT_POINTS_PER_DOLLAR_REDEEM = 20; // 20 pts = $1 off
const DEFAULT_POINTS_EARN_RATE = 1; // 1 pt per $1 spent
const escapeRegex = (str) => String(str).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { orderFor, recipient, items, deliveryMethod, promoCode, redeemPoints } = req.body;

    if (
      !orderFor ||
      !recipient?.name?.trim() ||
      !recipient?.email?.trim() ||
      !recipient?.phone?.trim() ||
      !recipient?.address?.trim() ||
      !recipient?.pin?.trim() ||
      !items?.length
    ) {
      return res.status(400).json({ message: "Missing required order or shipping fields!" });
    }

    // Validate productIds and recompute authoritative prices from DB
    const enrichedItems = [];
    let computedSubtotal = 0;

    for (const item of items) {
      if (!item?.productId || !mongoose.Types.ObjectId.isValid(item.productId)) {
        return res.status(400).json({
          message: `Item "${item?.name || "product"}" is not available for online checkout yet.`,
        });
      }
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      const prod = await Product.findOne({ _id: item.productId, isDelete: false }).select("name images sellingPrice stock");
      if (!prod) {
        return res.status(404).json({ message: `Product "${item?.name || item.productId}" not found.` });
      }
      if (prod.stock < qty) {
        return res.status(400).json({ message: `Insufficient stock for "${prod.name}". Available: ${prod.stock}.` });
      }

      computedSubtotal += prod.sellingPrice * qty;
      enrichedItems.push({
        productId: prod._id,
        name: prod.name,
        image: prod.images?.[0] || "",
        quantity: qty,
        price: prod.sellingPrice,
        shade: item.shade ? String(item.shade).trim() : undefined,
        size: item.size ? String(item.size).trim() : undefined,
      });
    }

    // Read store configuration from StoreSetting (with safe defaults)
    const settingsDoc = await StoreSetting.findOne({ key: "store_config" }).lean();
    const cfg = settingsDoc?.value || {};
    const pointsPerDollarRedeem = Math.max(
      1,
      Number(cfg.pointsPerDollarRedeemed ?? DEFAULT_POINTS_PER_DOLLAR_REDEEM)
    );
    const pointsEarnRate = Math.max(
      0,
      Number(cfg.pointsPerDollarEarned ?? DEFAULT_POINTS_EARN_RATE)
    );

    const codeKey = String(promoCode || "").trim().toUpperCase();
    let appliedPromoDoc = null;
    let discountPct = 0;
    if (codeKey) {
      const promo = await PromoCode.findOne({ code: codeKey, isActive: true });
      if (
        promo &&
        (!promo.expiresAt || promo.expiresAt > new Date()) &&
        (promo.usageLimit == null || promo.usedCount < promo.usageLimit) &&
        computedSubtotal >= (promo.minOrderAmount || 0)
      ) {
        appliedPromoDoc = promo;
        discountPct = promo.percent;
      }
    }
    const promoDiscount = Math.round(((computedSubtotal * discountPct) / 100) * 100) / 100;
    const afterPromo = Math.max(0, computedSubtotal - promoDiscount);

    // Loyalty points redemption
    let actualRedeemedPoints = 0;
    let pointsDiscount = 0;
    const requestedPts = Math.max(0, Math.floor(Number(redeemPoints) || 0));
    if (requestedPts > 0) {
      const userDoc = await User.findById(userId).select("loyaltyPoints");
      const availablePts = Math.max(0, Number(userDoc?.loyaltyPoints || 0));
      const maxPtsForOrder = Math.floor(afterPromo) * pointsPerDollarRedeem;
      const cappedPts = Math.min(requestedPts, availablePts, maxPtsForOrder);
      actualRedeemedPoints = Math.floor(cappedPts / pointsPerDollarRedeem) * pointsPerDollarRedeem;
      pointsDiscount = Math.round((actualRedeemedPoints / pointsPerDollarRedeem) * 100) / 100;
    }

    const totalDiscount = Math.round((promoDiscount + pointsDiscount) * 100) / 100;
    const afterDiscount = Math.max(0, Math.round((afterPromo - pointsDiscount) * 100) / 100);

    const freeThreshold = Number(cfg.freeShippingThreshold ?? 50);
    const stdFee = Number(cfg.standardShippingFee ?? 5);
    const expFee = Number(cfg.expressShippingFee ?? 15);

    const method = deliveryMethod === "express" ? "express" : "original";
    const shippingFee = method === "express" ? expFee : afterDiscount >= freeThreshold ? 0 : stdFee;
    const computedTotal = Math.round((afterDiscount + shippingFee) * 100) / 100;
    const daysToAdd = method === "express" ? 2 : 5;
    const earnedPoints = Math.floor(afterDiscount * pointsEarnRate);

    // Atomically decrement product stock first (prevents overselling on concurrent orders)
    const decremented = [];
    for (const it of enrichedItems) {
      const updatedProd = await Product.findOneAndUpdate(
        { _id: it.productId, stock: { $gte: it.quantity }, isDelete: false },
        { $inc: { stock: -it.quantity } },
        { new: true }
      );
      if (!updatedProd) {
        await Promise.all(
          decremented.map((d) =>
            Product.findByIdAndUpdate(d.productId, { $inc: { stock: d.quantity } }).catch(() => null)
          )
        );
        return res.status(409).json({
          message: `Insufficient stock for "${it.name}". Please adjust your cart quantity.`,
        });
      }
      decremented.push(it);
    }

    // Atomically reserve promo code usage if one was applied
    if (appliedPromoDoc) {
      const promoReserved = await PromoCode.findOneAndUpdate(
        {
          _id: appliedPromoDoc._id,
          isActive: true,
          $or: [
            { usageLimit: null },
            { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
          ],
        },
        { $inc: { usedCount: 1 } }
      );
      if (!promoReserved) {
        await Promise.all(
          decremented.map((d) =>
            Product.findByIdAndUpdate(d.productId, { $inc: { stock: d.quantity } }).catch(() => null)
          )
        );
        return res.status(409).json({
          message: `Promo code "${appliedPromoDoc.code}" is no longer available.`,
        });
      }
    }

    const order = await Order.create({
      userId,
      orderFor,
      recipient,
      amount: computedTotal,
      discount: totalDiscount,
      pointsRedeemed: actualRedeemedPoints,
      pointsEarned: earnedPoints,
      items: enrichedItems,
      deliveryMethod: method,
      deliveryDate: new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000),
    });

    // Apply net loyalty points delta
    const netPointsDelta = earnedPoints - actualRedeemedPoints;
    if (netPointsDelta !== 0) {
      await User.findByIdAndUpdate(userId, [
        {
          $set: {
            loyaltyPoints: {
              $max: [0, { $add: [{ $ifNull: ["$loyaltyPoints", 0] }, netPointsDelta] }],
            },
          },
        },
      ]);
    }

    return res.status(201).json({
      message: "Order created successfully",
      order,
      loyaltyPointsEarned: earnedPoints,
      loyaltyPointsRedeemed: actualRedeemedPoints,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return res.status(500).json({ message: "Internal server error!" });
  }
};

const cancelUserOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!["pending", "confirmed", "processing"].includes(order.status)) {
      return res.status(400).json({ message: `Cannot cancel order with status '${order.status}'` });
    }

    order.status = "cancelled";
    await order.save();

    // Restore stock & reverse net loyalty points for cancelled order
    const earnedPts =
      order.pointsEarned != null
        ? order.pointsEarned
        : Math.floor(
            (order.items || []).reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 1), 0)
          );
    const redeemedPts = Number(order.pointsRedeemed || 0);
    const cancelPointsDelta = redeemedPts - earnedPts; // refund redeemed, remove earned
    await Promise.all([
      ...(order.items || []).map((it) =>
        Product.findByIdAndUpdate(it.productId, { $inc: { stock: it.quantity || 1 } }).catch(() => null)
      ),
      cancelPointsDelta !== 0
        ? User.findByIdAndUpdate(userId, [
            {
              $set: {
                loyaltyPoints: {
                  $max: [0, { $add: [{ $ifNull: ["$loyaltyPoints", 0] }, cancelPointsDelta] }],
                },
              },
            },
          ]).catch(() => null)
        : Promise.resolve(),
    ]);

    return res.status(200).json({ message: "Order cancelled successfully", order });
  } catch (error) {
    console.error("Error cancelling order:", error);
    return res.status(500).json({ message: "Internal server error!" });
  }
};

const ALLOWED_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const updateOrderStatus = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { orderId, status, trackingNumber, courier } = req.body;
    if (!orderId) {
      return res.status(400).json({ message: "Missing required orderId!" });
    }
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }
    if (status && !ALLOWED_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status '${status}'` });
    }

    const existing = await Order.findById(orderId);
    if (!existing) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (status && existing.status === "cancelled" && status !== "cancelled") {
      return res.status(400).json({ message: "Cannot change status of an already cancelled order" });
    }

    const prevStatus = existing.status;
    if (status) {
      existing.status = status;
      if (status === "shipped" && !existing.shippedAt) {
        existing.shippedAt = new Date();
      }
    }
    if (trackingNumber !== undefined) {
      existing.trackingNumber = String(trackingNumber).trim();
    }
    if (courier !== undefined) {
      existing.courier = String(courier).trim();
    }
    await existing.save();

    // If admin cancels the order, restore stock & reverse net loyalty points once
    if (status === "cancelled" && prevStatus !== "cancelled") {
      const earnedPts =
        existing.pointsEarned != null
          ? existing.pointsEarned
          : Math.floor(
              (existing.items || []).reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 1), 0)
            );
      const redeemedPts = Number(existing.pointsRedeemed || 0);
      const cancelPointsDelta = redeemedPts - earnedPts;

      await Promise.all([
        ...(existing.items || []).map((it) =>
          Product.findByIdAndUpdate(it.productId, { $inc: { stock: it.quantity || 1 } }).catch(() => null)
        ),
        cancelPointsDelta !== 0
          ? User.findByIdAndUpdate(existing.userId, [
              {
                $set: {
                  loyaltyPoints: {
                    $max: [0, { $add: [{ $ifNull: ["$loyaltyPoints", 0] }, cancelPointsDelta] }],
                  },
                },
              },
            ]).catch(() => null)
          : Promise.resolve(),
      ]);
    }

    return res.status(200).json({ message: "Order updated successfully", order: existing });
  } catch (error) {
    console.error("Error updating order status:", error);
    return res.status(500).json({ message: "Internal server error!" });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await Order.findOne({ _id: orderId, userId }).populate(
      "items.productId",
      "name images slug sellingPrice"
    );
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({ message: "Order found", order });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const { name, page, limit, status } = req.query;

    const query = { userId };
    if (name) {
      query["recipient.name"] = { $regex: escapeRegex(name), $options: "i" };
    }
    
    if (status) {
      query.status = status;
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [userOrders, totalOrders] = await Promise.all([
      Order.find(query)
        .populate("items.productId", "name images slug sellingPrice")
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 }),
      Order.countDocuments(query)
    ]);

    return res.status(200).json({
      message: "Orders fetched successfully",
      data: userOrders,
      pagination: {
        total_items: totalOrders,
        current_page: pageNum,
        limit: limitNum,
        has_more: skip + userOrders.length < totalOrders
      }
    });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getOrderStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let currentStart, currentEnd, prevStart, prevEnd;

    if (startDate && endDate) {
      currentStart = new Date(startDate);
      currentEnd = new Date(endDate);

      if (isNaN(currentStart.getTime()) || isNaN(currentEnd.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }

      if (currentStart > currentEnd) {
        return res.status(400).json({ message: "startDate cannot be after endDate" });
      }

      const diffTime = currentEnd.getTime() - currentStart.getTime();
      prevStart = new Date(currentStart.getTime() - diffTime);
      prevEnd = new Date(currentStart.getTime());
    } else {
      const now = new Date();
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
      currentEnd = now;

      prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    }

    const [stats] = await Order.aggregate([
      {
        $facet: {
          current: [
            { $match: { createdAt: { $gte: currentStart, $lte: currentEnd } } },
            {
              $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                deliveredOrders: {
                  $sum: { $cond: [{ $eq: ["$status", "delivered"] }, 1, 0] },
                },
                pendingOrders: {
                  $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
                },
              },
            },
          ],
          previous: [
            { $match: { createdAt: { $gte: prevStart, $lte: prevEnd } } },
            {
              $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                deliveredOrders: {
                  $sum: { $cond: [{ $eq: ["$status", "delivered"] }, 1, 0] },
                },
                pendingOrders: {
                  $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
                },
              },
            },
          ],
        },
      },
    ]);

    const currentMonth = stats?.current?.[0] || {
      totalOrders: 0,
      deliveredOrders: 0,
      pendingOrders: 0,
    };

    const prevMonth = stats?.previous?.[0] || {
      totalOrders: 0,
      deliveredOrders: 0,
      pendingOrders: 0,
    };

    return res.status(200).json({
      message: "Order stats fetched successfully",
      data: {
        currentMonth: {
          totalOrders: currentMonth.totalOrders,
          deliveredOrders: currentMonth.deliveredOrders,
          pendingOrders: currentMonth.pendingOrders,
        },
        prevMonth: {
          totalOrders: prevMonth.totalOrders,
          deliveredOrders: prevMonth.deliveredOrders,
          pendingOrders: prevMonth.pendingOrders,
        },
        trends: {
          totalOrders: {
            difference: currentMonth.totalOrders - prevMonth.totalOrders,
            percentage: calculateTrend(currentMonth.totalOrders, prevMonth.totalOrders),
          },
          deliveredOrders: {
            difference: currentMonth.deliveredOrders - prevMonth.deliveredOrders,
            percentage: calculateTrend(currentMonth.deliveredOrders, prevMonth.deliveredOrders),
          },
          pendingOrders: {
            difference: currentMonth.pendingOrders - prevMonth.pendingOrders,
            percentage: calculateTrend(currentMonth.pendingOrders, prevMonth.pendingOrders),
          },
        },
        range: {
          current: { start: currentStart, end: currentEnd },
          previous: { start: prevStart, end: prevEnd },
        },
      },
    });
  } catch (error) {
    console.error("Error fetching order stats:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { name, id, email, limit, page, status, startDate, endDate, sort } = req.query;
    const query = {};

    if (id) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }
      query._id = id;
    }

    if (name) {
      const escapedName = name.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      query["recipient.name"] = { $regex: escapedName, $options: "i" };
    }

    if (email) {
      const escapedEmail = email.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      query["recipient.email"] = { $regex: escapedEmail, $options: "i" };
    }

    if (status) {
      query.status = status;
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        query.createdAt = { $gte: start, $lte: end };
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;
    const allowedSorts = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      highest: { amount: -1 },
      lowest: { amount: 1 },
    };
    const sortOption = allowedSorts[sort] || { createdAt: -1 };

    const [allOrders, totalOrders] = await Promise.all([
      Order.find(query)
        .populate("items.productId", "name images slug sellingPrice")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Order.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalOrders / limitNum) || 1;

    return res.status(200).json({
      message: "Orders fetched successfully",
      data: allOrders,
      pagination: {
        total_items: totalOrders,
        total_pages: totalPages,
        current_page: pageNum,
        limit: limitNum,
        has_more: pageNum < totalPages,
      },
    });
  } catch (error) {
    console.error("Error fetching all orders:", error);
    return res.status(500).json({ message: "Internal server error!" });
  }
};

export {
  createOrder,
  cancelUserOrder,
  updateOrderStatus,
  getOrderById,
  getUserOrders,
  getOrderStats,
  getAllOrders,
};
