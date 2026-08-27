import mongoose from "mongoose";

const policyCategorySchema = new mongoose.Schema(
  {
    categoryName: { type: String, required: true, trim: true },
  },
  {
    timestamps: true,
    collection: "policy_categories",
    versionKey: false,
  }
);

export const PolicyCategory = mongoose.model("PolicyCategory", policyCategorySchema);

export default policyCategorySchema;
