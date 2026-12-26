import mongoose from "mongoose";
const { Schema } = mongoose;

const orderTransactionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    products: [
      {
        product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, min: 1 },
        productPrice: { type: Number, required: true, min: 0 }, // price at time of order
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["Pending", "Delivered"], default: "Pending" },
    paymentMethod: { type: String, default: "Cash on Delivery" },
    confirmedByMerchant: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const OrderTransaction = mongoose.model("OrderTransaction", orderTransactionSchema);
export default OrderTransaction;
