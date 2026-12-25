import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  isDelete: {
    type: Boolean,
    default: false,
    index: true,
  },
  img_url: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
  },
});

const SubCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true,
  },
  isDelete: {
    type: Boolean,
    default: false,
    index: true,
  },
});


export const Category =
  mongoose.models.Category ||
  mongoose.model("Category", CategorySchema);

export const SubCategory =
  mongoose.models.SubCategory ||
  mongoose.model("SubCategory", SubCategorySchema);

export default { Category, SubCategory };