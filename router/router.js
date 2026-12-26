import {
  addUser,
  login,
  getUsers,
  getProducts,
  addProduct,
  updateProduct,
  addOrder,
  getOrders,
  getAllOrders,
  deleteOrder,
  updateOrder,
  getSalesReport,
} from "../api/farmtotable-controller.js";
import { requireAuth, requireAdmin } from "./auth.js";

export default function router(app) {
  // Public
  app.post("/signup", addUser);
  app.post("/signin", login);
  app.get("/products", getProducts);

  // Any signed-in user
  app.post("/add-order", requireAuth, addOrder);
  app.get("/orders/:userId", requireAuth, getOrders); // own orders only (admins: anyone's)
  app.delete("/orders/:orderId", requireAuth, deleteOrder); // cancel own pending order

  // Admin only
  app.get("/users", requireAuth, requireAdmin, getUsers);
  app.get("/orders", requireAuth, requireAdmin, getAllOrders);
  app.post("/add-product", requireAuth, requireAdmin, addProduct);
  app.put("/products/:productId", requireAuth, requireAdmin, updateProduct);
  app.put("/orders/:orderId", requireAuth, requireAdmin, updateOrder);
  app.get("/sales-report/:period", requireAuth, requireAdmin, getSalesReport);

  // Anything else
  app.use((req, res) => res.status(404).json({ message: "Not found" }));
}
