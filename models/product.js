import mongoose from "mongoose";
const { Schema } = mongoose;

export const PRODUCT_TYPES = [
  "Crops",
  "Poultry",
  "Fruits",
  "Vegetables",
  "Dairy Products",
  "Grains and Legumes",
  "Herbs and Spices",
];

const productSchema = new Schema(
  {
    productName: { type: String, required: true, trim: true },
    productType: { type: String, enum: PRODUCT_TYPES, required: true },
    productPrice: { type: Number, required: true, min: 0 },
    productDesc: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 }, // units in stock
    imgURL: { type: String, required: true },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;
