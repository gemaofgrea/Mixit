import mongoose from "mongoose";

const SupportTicketSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    ticketId: { type: String, required: true, unique: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    category: { type: String, default: "General", trim: true },
    status: { type: String, enum: ["In Progress", "Open", "Resolved"], default: "Open" },
    replies: [
      {
        sender: { type: String, enum: ["user", "admin"], required: true },
        name: { type: String, trim: true, default: "Support" },
        message: { type: String, required: true, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const SubmissionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["newsletter", "contact", "feedback", "distributor", "booking", "career", "loyalty"],
      required: true,
      index: true,
    },
    email: { type: String, trim: true, lowercase: true },
    name: { type: String, trim: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "In Review", "Approved", "Replied", "Completed", "Rejected", "Archived"],
      default: "Pending",
    },
    adminNotes: { type: String, trim: true, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const StoreSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const CmsEntrySchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ["blog", "service", "faq", "skin-rule", "store", "job"],
      required: true,
      index: true,
    },
    slug: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SupportTicket =
  mongoose.models.SupportTicket || mongoose.model("SupportTicket", SupportTicketSchema);
export const Submission =
  mongoose.models.Submission || mongoose.model("Submission", SubmissionSchema);
export const StoreSetting =
  mongoose.models.StoreSetting || mongoose.model("StoreSetting", StoreSettingSchema);
export const CmsEntry =
  mongoose.models.CmsEntry || mongoose.model("CmsEntry", CmsEntrySchema);

