import { Router } from "express";
import mongoose from "mongoose";
import { authenticateUser, authorizeRoles } from "../middleware/authMiddleware.js";
import { Submission, SupportTicket, StoreSetting, CmsEntry } from "../models/submission.js";
import PromoCode from "../models/promoCode.js";
import User from "../models/user.js";

const DEFAULT_STORE_SETTINGS = {
  storeName: "MIVRA Cosmetics & Skincare",
  supportEmail: "concierge@mivra.com",
  freeShippingThreshold: 50,
  standardShippingFee: 5,
  expressShippingFee: 15,
  announcementText: "Complimentary shipping on orders over $50 • Use code MIVRA10 for 10% off",
  defaultCurrency: "USD",
  enableCod: true,
  enableUpi: true,
  enableCard: true,
  pointsPerDollarEarned: 1,
  pointsPerDollarRedeemed: 20,
  loyaltySignupBonus: 50,
};

const router = Router();

// Newsletter subscribe
router.post("/newsletter", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email || !/^[\w.-]+@[\w.-]+\.\w+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    const exists = await Submission.findOne({ type: "newsletter", email });
    if (exists) {
      return res.status(200).json({ message: "You are already subscribed to our newsletter." });
    }
    await Submission.create({ type: "newsletter", email });
    return res.status(201).json({ message: "Subscribed! Welcome to MIVRA updates." });
  } catch (err) {
    console.error("Newsletter error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Generic form submission endpoints
const createSubmissionHandler = (type, requiredFields = []) => async (req, res) => {
  try {
    const payload = req.body || {};
    for (const field of requiredFields) {
      if (!payload[field] || !String(payload[field]).trim()) {
        return res.status(400).json({ message: `Please provide ${field}.` });
      }
    }
    const entry = await Submission.create({
      type,
      email: payload.email ? String(payload.email).trim().toLowerCase() : undefined,
      name: payload.name || `${payload.firstName || ""} ${payload.lastName || ""}`.trim() || undefined,
      data: payload,
      userId: req.session?.userId || undefined,
    });
    return res.status(201).json({ message: "Submitted successfully.", id: entry._id });
  } catch (err) {
    console.error(`${type} submission error:`, err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

router.post("/contact", createSubmissionHandler("contact", ["email", "message"]));
router.post("/feedback", createSubmissionHandler("feedback", ["rating", "comment"]));
router.post("/distributor", createSubmissionHandler("distributor", ["companyName", "contactPerson", "email", "phone"]));
router.post("/booking", createSubmissionHandler("booking", ["service", "firstName", "email", "phone", "date", "time"]));
router.post("/careers/apply", createSubmissionHandler("career", ["jobTitle", "name", "email"]));

// Loyalty Club join (awards 50 points to logged-in user)
router.post("/loyalty/join", async (req, res) => {
  try {
    const { name, email, dateOfBirth } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required." });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    await Submission.create({
      type: "loyalty",
      email: cleanEmail,
      name: String(name).trim(),
      data: { dateOfBirth },
      userId: req.session?.userId || undefined,
    });

    const settingsDoc = await StoreSetting.findOne({ key: "store_config" }).lean();
    const signupBonus = Math.max(0, Number(settingsDoc?.value?.loyaltySignupBonus ?? DEFAULT_STORE_SETTINGS.loyaltySignupBonus));

    let points = signupBonus;
    if (req.session?.userId) {
      const user = await User.findById(req.session.userId);
      if (user) {
        if (!user.isLoyaltyMember) {
          user.isLoyaltyMember = true;
          user.loyaltyPoints = (user.loyaltyPoints || 0) + signupBonus;
        }
        if (dateOfBirth && !user.dateOfBirth) {
          user.dateOfBirth = dateOfBirth;
        }
        await user.save();
        points = user.loyaltyPoints;
      }
    }

    return res.status(201).json({
      message: `Welcome to The MIVRA Club! You earned ${signupBonus} bonus points.`,
      points,
    });
  } catch (err) {
    console.error("Loyalty join error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Authenticated Support Requests
router.get("/support", authenticateUser, async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ data: tickets });
  } catch (err) {
    console.error("Support GET error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/support", authenticateUser, async (req, res) => {
  try {
    const { subject, message, category } = req.body || {};
    if (!subject?.trim() || !message?.trim()) {
      return res.status(400).json({ message: "Subject and message are required." });
    }
    const count = await SupportTicket.countDocuments({ userId: req.user._id });
    const ticketId = `REQ-${Date.now().toString().slice(-5)}-${count + 1}`;
    const ticket = await SupportTicket.create({
      userId: req.user._id,
      ticketId,
      subject: subject.trim(),
      message: message.trim(),
      category: category?.trim() || "General",
      status: "Open",
      replies: [],
    });
    return res.status(201).json({ message: "Support request created.", data: ticket });
  } catch (err) {
    console.error("Support POST error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/support/:id/reply", authenticateUser, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket ID" });
    }
    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ message: "Reply message is required." });
    const senderName = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() || req.user.email;
    const ticket = await SupportTicket.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $push: { replies: { sender: "user", name: senderName, message, createdAt: new Date() } } },
      { new: true }
    );
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    return res.status(200).json({ message: "Reply sent.", data: ticket });
  } catch (err) {
    console.error("User ticket reply error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Public Store Settings read
router.get("/settings", async (req, res) => {
  try {
    const doc = await StoreSetting.findOne({ key: "store_config" }).lean();
    return res.status(200).json({
      data: { ...DEFAULT_STORE_SETTINGS, ...(doc?.value || {}) },
    });
  } catch (err) {
    console.error("Settings GET error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Admin endpoints for submissions, tickets & settings
router.get("/admin/submissions", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const { type } = req.query;
    const query = type ? { type: String(type) } : {};
    const rows = await Submission.find(query).sort({ createdAt: -1 }).limit(200).lean();
    return res.status(200).json({ data: rows });
  } catch (err) {
    console.error("Admin submissions GET error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

const ALLOWED_SUBMISSION_STATUSES = [
  "Pending",
  "Confirmed",
  "In Review",
  "Approved",
  "Replied",
  "Completed",
  "Rejected",
  "Archived",
];

router.patch("/admin/submissions/:id", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const updates = {};
    if (req.body?.status !== undefined) {
      if (!ALLOWED_SUBMISSION_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      updates.status = req.body.status;
    }
    if (req.body?.adminNotes !== undefined) {
      updates.adminNotes = String(req.body.adminNotes).trim();
    }
    const entry = await Submission.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!entry) return res.status(404).json({ message: "Submission not found" });
    return res.status(200).json({ message: "Submission updated.", data: entry });
  } catch (err) {
    console.error("Admin submissions PATCH error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Promo Codes — public validation + admin CRUD
router.get("/promos/validate", async (req, res) => {
  try {
    const code = String(req.query?.code || "").trim().toUpperCase();
    const subtotal = Number(req.query?.subtotal || 0);
    if (!code) return res.status(400).json({ message: "Promo code is required." });

    const promo = await PromoCode.findOne({ code, isActive: true }).lean();
    if (!promo) {
      return res.status(404).json({ message: "Invalid or inactive promo code." });
    }
    if (promo.expiresAt && new Date(promo.expiresAt) <= new Date()) {
      return res.status(400).json({ message: "This promo code has expired." });
    }
    if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit) {
      return res.status(400).json({ message: "This promo code has reached its usage limit." });
    }
    if (subtotal > 0 && subtotal < (promo.minOrderAmount || 0)) {
      return res.status(400).json({
        message: `Minimum order of $${Number(promo.minOrderAmount).toFixed(2)} required for ${promo.code}.`,
      });
    }
    return res.status(200).json({
      data: {
        code: promo.code,
        label: promo.label || `${promo.percent}% off`,
        percent: promo.percent,
        minOrderAmount: promo.minOrderAmount || 0,
      },
    });
  } catch (err) {
    console.error("Promo validate error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/admin/promos", authenticateUser, authorizeRoles("admin"), async (_req, res) => {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ data: promos });
  } catch (err) {
    console.error("Admin promos GET error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/admin/promos", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const code = String(req.body?.code || "").trim().toUpperCase();
    const percent = Number(req.body?.percent);
    if (!code || !/^[A-Z0-9_-]{3,24}$/.test(code)) {
      return res.status(400).json({ message: "Code must be 3–24 letters, numbers, - or _." });
    }
    if (!Number.isFinite(percent) || percent < 1 || percent > 90) {
      return res.status(400).json({ message: "Discount percent must be between 1 and 90." });
    }
    const exists = await PromoCode.findOne({ code });
    if (exists) {
      return res.status(409).json({ message: "Promo code already exists." });
    }
    const promo = await PromoCode.create({
      code,
      label: String(req.body?.label || "").trim(),
      percent,
      minOrderAmount: Math.max(0, Number(req.body?.minOrderAmount) || 0),
      usageLimit: req.body?.usageLimit ? Math.max(1, Number(req.body.usageLimit)) : null,
      expiresAt: req.body?.expiresAt ? new Date(req.body.expiresAt) : null,
      isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
    });
    return res.status(201).json({ message: "Promo code created.", data: promo });
  } catch (err) {
    console.error("Admin promos POST error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/admin/promos/:id", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid promo ID" });
    }
    const updates = {};
    if (req.body?.code !== undefined) updates.code = String(req.body.code).trim().toUpperCase();
    if (req.body?.label !== undefined) updates.label = String(req.body.label).trim();
    if (req.body?.percent !== undefined) {
      const pct = Number(req.body.percent);
      if (!Number.isFinite(pct) || pct < 1 || pct > 90) {
        return res.status(400).json({ message: "Discount percent must be between 1 and 90." });
      }
      updates.percent = pct;
    }
    if (req.body?.minOrderAmount !== undefined) updates.minOrderAmount = Math.max(0, Number(req.body.minOrderAmount) || 0);
    if (req.body?.usageLimit !== undefined) updates.usageLimit = req.body.usageLimit ? Math.max(1, Number(req.body.usageLimit)) : null;
    if (req.body?.expiresAt !== undefined) updates.expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;
    if (req.body?.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);

    const promo = await PromoCode.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!promo) return res.status(404).json({ message: "Promo code not found" });
    return res.status(200).json({ message: "Promo code updated.", data: promo });
  } catch (err) {
    console.error("Admin promos PUT error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/admin/promos/:id", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid promo ID" });
    }
    await PromoCode.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: "Promo code deleted." });
  } catch (err) {
    console.error("Admin promos DELETE error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/admin/submissions/:id", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    await Submission.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: "Submission deleted." });
  } catch (err) {
    console.error("Admin submissions DELETE error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/admin/support", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const tickets = await SupportTicket.find()
      .populate("userId", "firstName lastName email")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.status(200).json({ data: tickets });
  } catch (err) {
    console.error("Admin support GET error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.patch("/admin/support/:id", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket ID" });
    }
    const { status } = req.body || {};
    if (!["Open", "In Progress", "Resolved"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    return res.status(200).json({ message: "Ticket updated.", data: ticket });
  } catch (err) {
    console.error("Admin support PATCH error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/admin/support/:id/reply", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket ID" });
    }
    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ message: "Reply message is required." });
    const adminName = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() || "MIVRA Support";
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      {
        $push: { replies: { sender: "admin", name: adminName, message, createdAt: new Date() } },
        $set: { status: "In Progress" },
      },
      { new: true }
    ).populate("userId", "firstName lastName email");
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    return res.status(200).json({ message: "Reply posted.", data: ticket });
  } catch (err) {
    console.error("Admin ticket reply error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/admin/settings", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const value = req.body || {};
    const doc = await StoreSetting.findOneAndUpdate(
      { key: "store_config" },
      { value },
      { upsert: true, new: true }
    );
    return res.status(200).json({ message: "Settings saved.", data: doc.value });
  } catch (err) {
    console.error("Admin settings PUT error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Shared CMS CRUD (blog, service, faq, skin-rule, store, job)
const CMS_KINDS = ["blog", "service", "faq", "skin-rule", "store", "job"];

router.get("/cms/:kind", async (req, res) => {
  try {
    const { kind } = req.params;
    if (!CMS_KINDS.includes(kind)) {
      return res.status(400).json({ message: "Invalid CMS kind" });
    }
    const items = await CmsEntry.find({ kind, isPublished: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    return res.status(200).json({ data: items });
  } catch (err) {
    console.error("CMS GET error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/admin/cms/:kind", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kind } = req.params;
    if (!CMS_KINDS.includes(kind)) {
      return res.status(400).json({ message: "Invalid CMS kind" });
    }
    const items = await CmsEntry.find({ kind }).sort({ order: 1, createdAt: -1 }).lean();
    return res.status(200).json({ data: items });
  } catch (err) {
    console.error("Admin CMS GET error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/admin/cms/:kind", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kind } = req.params;
    if (!CMS_KINDS.includes(kind)) {
      return res.status(400).json({ message: "Invalid CMS kind" });
    }
    const { title, slug, data, isPublished, order } = req.body || {};
    if (!title?.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }
    const finalSlug =
      slug?.trim() ||
      title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    const item = await CmsEntry.create({
      kind,
      title: title.trim(),
      slug: finalSlug,
      data: data || {},
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      order: typeof order === "number" ? order : 0,
    });
    return res.status(201).json({ message: "Created successfully.", data: item });
  } catch (err) {
    console.error("Admin CMS POST error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/admin/cms/:kind/:id", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kind, id } = req.params;
    if (!CMS_KINDS.includes(kind) || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid CMS kind or ID" });
    }
    const { title, slug, data, isPublished, order } = req.body || {};
    const updates = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (slug !== undefined) updates.slug = String(slug).trim();
    if (data !== undefined) updates.data = data;
    if (isPublished !== undefined) updates.isPublished = Boolean(isPublished);
    if (order !== undefined) updates.order = Number(order) || 0;

    const item = await CmsEntry.findOneAndUpdate({ _id: id, kind }, updates, { new: true });
    if (!item) return res.status(404).json({ message: "CMS item not found" });
    return res.status(200).json({ message: "Updated successfully.", data: item });
  } catch (err) {
    console.error("Admin CMS PUT error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/admin/cms/:kind/:id", authenticateUser, authorizeRoles("admin"), async (req, res) => {
  try {
    const { kind, id } = req.params;
    if (!CMS_KINDS.includes(kind) || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid CMS kind or ID" });
    }
    await CmsEntry.findOneAndDelete({ _id: id, kind });
    return res.status(200).json({ message: "Deleted successfully." });
  } catch (err) {
    console.error("Admin CMS DELETE error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;

