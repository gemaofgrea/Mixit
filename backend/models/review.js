import mongoose from "mongoose"

const ReviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
    isDelete: {
      type: Boolean,
      default: false,
      index: true,
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    product:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
    adminReply: {
      type: String,
      trim: true,
      default: "",
    },
    adminRepliedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const Review = mongoose.model("Review", ReviewSchema);

export default Review;