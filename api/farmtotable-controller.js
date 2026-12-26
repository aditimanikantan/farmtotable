import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import Product from "../models/product.js";
import OrderTransaction from "../models/order_transaction.js";
import { getJwtSecret } from "../server/config.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ---------- Users ----------

const addUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    // Everyone who signs up is a customer. Admins are created with `npm run seed`.
    await User.create({ firstName, lastName, email, password: hashedPassword, userType: "customer" });
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }
    console.error("Error signing up:", error);
    res.status(500).json({ error: "Error signing up" });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    console.error("Error retrieving users:", error);
    res.status(500).json({ error: "Error retrieving users" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    const isPasswordValid = user && (await bcryptjs.compare(password, user.password));
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user._id, userType: user.userType }, getJwtSecret(), {
      expiresIn: "1h",
    });
    res.json({ message: "Login successful!", token });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ error: "Error logging in" });
  }
};

// ---------- Products ----------

const getProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    console.error("Error retrieving products:", error);
    res.status(500).json({ error: "Error retrieving products" });
  }
};

const addProduct = async (req, res) => {
  try {
    const { productName, productType, productPrice, productDesc, quantity, imgURL } = req.body;
    const product = await Product.create({
      productName,
      productType,
      productPrice,
      productDesc,
      quantity,
      imgURL,
    });
    res.status(201).json({ message: "Product created successfully", product });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    console.error("Error adding product:", error);
    res.status(500).json({ error: "Error adding product" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!isValidId(productId)) return res.status(400).json({ error: "Invalid product ID" });

    const allowed = ["productName", "productType", "productPrice", "productDesc", "quantity", "imgURL"];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const product = await Product.findByIdAndUpdate(productId, updates, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ error: "Product not found" });

    res.status(200).json({ message: "Product updated successfully", updatedProduct: product });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    console.error("Error updating product:", error);
    res.status(500).json({ error: "Error updating product" });
  }
};

// ---------- Orders ----------

const addOrder = async (req, res) => {
  try {
    const { products } = req.body;
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one product" });
    }

    // Prices and totals are calculated on the server from the database,
    // so a customer can't change them by editing the request.
    const items = [];
    let totalAmount = 0;
    for (const { product: productId, quantity } of products) {
      if (!isValidId(productId) || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ error: "Each item needs a valid product and quantity" });
      }
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ error: "A product in your cart no longer exists" });
      }
      if (product.quantity < quantity) {
        return res.status(409).json({
          error: `Only ${product.quantity} left of ${product.productName}`,
        });
      }
      items.push({ product: product._id, quantity, productPrice: product.productPrice });
      totalAmount += quantity * product.productPrice;
    }

    const newOrder = await OrderTransaction.create({
      user: req.user.userId,
      products: items,
      totalAmount,
    });
    res.status(201).json({ message: "Order created successfully", newOrder });
  } catch (error) {
    console.error("Error adding order:", error);
    res.status(500).json({ error: "Error adding order" });
  }
};

const populateOrder = (query) =>
  query
    .populate("user", "firstName lastName email")
    .populate("products.product", "productName productType productPrice productDesc imgURL");

const getOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!isValidId(userId)) return res.status(400).json({ error: "Invalid user ID" });

    // Customers can only see their own orders.
    if (req.user.userId !== userId && req.user.userType !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const orders = await populateOrder(OrderTransaction.find({ user: userId }).sort({ createdAt: -1 }));
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error retrieving orders:", error);
    res.status(500).json({ error: "Error retrieving orders" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await populateOrder(OrderTransaction.find().sort({ createdAt: -1 }));
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error retrieving orders:", error);
    res.status(500).json({ error: "Error retrieving orders" });
  }
};

// Customers can cancel their own order while it is still unconfirmed. Admins can remove any.
const deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!isValidId(orderId)) return res.status(400).json({ error: "Invalid order ID" });

    const order = await OrderTransaction.findById(orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    const isAdmin = req.user.userType === "admin";
    const isOwner = order.user.toString() === req.user.userId;
    if (!isAdmin && !isOwner) return res.status(403).json({ error: "Forbidden" });
    if (!isAdmin && order.confirmedByMerchant) {
      return res.status(409).json({ error: "This order has already been confirmed" });
    }

    await order.deleteOne();
    res.status(200).json({ message: "Order cancelled successfully" });
  } catch (error) {
    console.error("Error deleting order:", error);
    res.status(500).json({ error: "Error deleting order" });
  }
};

// Admin confirms an order: marks it delivered and takes the items out of stock.
const updateOrder = async (req, res) => {
  const { orderId } = req.params;
  if (!isValidId(orderId)) return res.status(400).json({ error: "Invalid order ID" });

  try {
    // Atomically claim the order, so confirming twice can't reduce stock twice.
    const order = await OrderTransaction.findOneAndUpdate(
      { _id: orderId, confirmedByMerchant: false },
      { confirmedByMerchant: true, status: "Delivered" },
      { new: true }
    );
    if (!order) {
      const exists = await OrderTransaction.exists({ _id: orderId });
      return exists
        ? res.status(409).json({ error: "Order is already confirmed" })
        : res.status(404).json({ error: "Order not found" });
    }

    // Reduce stock only if enough is left; undo everything if any item runs short.
    const reduced = [];
    for (const { product, quantity } of order.products) {
      const result = await Product.updateOne(
        { _id: product, quantity: { $gte: quantity } },
        { $inc: { quantity: -quantity } }
      );
      if (result.modifiedCount === 0) {
        for (const r of reduced) {
          await Product.updateOne({ _id: r.product }, { $inc: { quantity: r.quantity } });
        }
        await OrderTransaction.updateOne(
          { _id: orderId },
          { confirmedByMerchant: false, status: "Pending" }
        );
        return res.status(409).json({ error: "Not enough stock to fulfil this order" });
      }
      reduced.push({ product, quantity });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error("Error updating order:", error);
    res.status(500).json({ error: "Error updating order" });
  }
};

// ---------- Sales report ----------

const PERIOD_DAYS = { weekly: 7, monthly: 30, annually: 365 };

const getSalesReport = async (req, res) => {
  const { period } = req.params;
  if (!PERIOD_DAYS[period]) {
    return res.status(400).json({ error: "Invalid period specified" });
  }

  try {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - PERIOD_DAYS[period] * 24 * 60 * 60 * 1000);

    const salesData = await OrderTransaction.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate }, status: "Delivered" } },
      { $unwind: "$products" },
      {
        $group: {
          _id: "$products.product",
          totalSales: { $sum: { $multiply: ["$products.productPrice", "$products.quantity"] } },
          totalQuantity: { $sum: "$products.quantity" },
        },
      },
      { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "productDetails" } },
      { $unwind: "$productDetails" },
      {
        $project: {
          productName: "$productDetails.productName",
          productType: "$productDetails.productType",
          totalSales: 1,
          totalQuantity: 1,
        },
      },
      { $sort: { totalSales: -1 } },
    ]);

    res.status(200).json({ period, startDate, endDate, salesData });
  } catch (error) {
    console.error("Error fetching sales report:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export {
  addUser,
  getUsers,
  login,
  getProducts,
  addProduct,
  updateProduct,
  addOrder,
  getOrders,
  getAllOrders,
  deleteOrder,
  updateOrder,
  getSalesReport,
};
