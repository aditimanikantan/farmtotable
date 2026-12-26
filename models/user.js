import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    userType: { type: String, enum: ["customer", "admin"], default: "customer" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // bcrypt hash, never sent to clients
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
