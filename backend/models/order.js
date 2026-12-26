
import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    orderFor: {
      type: String,
      enum: ["self", "other"],
      default: "self",
      required: true,
    },

    recipient: {
      name: {
        type: String,
        trim: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        trim: true,
      },
      address: {
        type: String,
        trim: true,
      },
      pin: {
        type: String,
        trim: true,
      },
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    pointsRedeemed: {
      type: Number,
      default: 0,
      min: 0,
    },

    pointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: {
          type: String,
          trim: true,
        },
        image: {
          type: String,
          trim: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
          default: 1,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
        shade: {
          type: String,
          trim: true,
        },
        size: {
          type: String,
          trim: true,
        },
      },
    ],
    
    deliveryDate: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },

    deliveryMethod: {
      type: String,
      enum: ["original", "express"],
      default: "original",
    },

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending",
      required: true,
    },

    trackingNumber: {
      type: String,
      trim: true,
      default: "",
    },

    courier: {
      type: String,
      trim: true,
      default: "",
    },

    shippedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Order ||
  mongoose.model("Order", OrderSchema);
