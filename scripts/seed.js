// Creates the admin account (from ADMIN_EMAIL / ADMIN_PASSWORD in .env)
// and a few sample products if the shop is empty. Safe to run more than once.
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import User from "../models/user.js";
import Product from "../models/product.js";
import { MONGODB_URI } from "../server/config.js";

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

const SAMPLE_PRODUCTS = [
  { productName: "Tomatoes", productType: "Vegetables", productPrice: 40, productDesc: "Fresh red tomatoes, per kg", quantity: 50 },
  { productName: "Alphonso Mangoes", productType: "Fruits", productPrice: 350, productDesc: "Ratnagiri Alphonso, per dozen", quantity: 20 },
  { productName: "Free-range Eggs", productType: "Poultry", productPrice: 90, productDesc: "Farm eggs, pack of 12", quantity: 40 },
  { productName: "Cow Milk", productType: "Dairy Products", productPrice: 60, productDesc: "Fresh whole milk, 1 litre", quantity: 30 },
  { productName: "Basmati Rice", productType: "Grains and Legumes", productPrice: 120, productDesc: "Aged basmati, per kg", quantity: 100 },
  { productName: "Turmeric Powder", productType: "Herbs and Spices", productPrice: 80, productDesc: "Organic turmeric, 200 g", quantity: 60 },
].map((p) => ({ ...p, imgURL: "/ftb.png" }));

async function seed() {
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
    process.exit(1);
  }
  await mongoose.connect(MONGODB_URI);

  const email = ADMIN_EMAIL.toLowerCase().trim();
  const password = await bcryptjs.hash(ADMIN_PASSWORD, 10);
  await User.updateOne(
    { email },
    { $set: { userType: "admin", password }, $setOnInsert: { firstName: "Admin", lastName: "User" } },
    { upsert: true }
  );
  console.log(`Admin account ready: ${email}`);

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(SAMPLE_PRODUCTS);
    console.log(`Added ${SAMPLE_PRODUCTS.length} sample products`);
  } else {
    console.log("Products already exist, skipping sample products");
  }

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exit(1);
});
