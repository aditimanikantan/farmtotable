import React, { useState, useEffect, useMemo, useCallback } from "react";
import api, { getCurrentUser, errorMessage } from "../api.js";
import ShoppingCart from "./ShoppingCart.js";
import OrderList from "./OrderList.js";
import "./Shop.css";

function ProductList() {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState(null);
  const [sortCriteria, setSortCriteria] = useState("productName");
  const [sortOrder, setSortOrder] = useState("asc");

  const fetchProducts = useCallback(async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    const user = getCurrentUser();
    if (!user) return;
    try {
      const response = await api.get(`/orders/${user.userId}`);
      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, [fetchProducts, fetchOrders]);

  // Sorted copy for display. (The old version re-sorted inside a useEffect
  // that depended on `products`, which re-rendered forever.)
  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      const valueA = a[sortCriteria];
      const valueB = b[sortCriteria];
      if (valueA < valueB) return sortOrder === "asc" ? -1 : 1;
      if (valueA > valueB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [products, sortCriteria, sortOrder]);

  const handleAddToCart = (product) => {
    const existingItem = cartItems.find((item) => item.id === product._id);
    const inCart = existingItem ? existingItem.quantity : 0;
    if (inCart >= product.quantity) {
      alert(`Only ${product.quantity} ${product.productName} in stock.`);
      return;
    }
    if (existingItem) {
      setCartItems(
        cartItems.map((item) =>
          item.id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCartItems([
        ...cartItems,
        { id: product._id, name: product.productName, price: product.productPrice, quantity: 1 },
      ]);
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty. Please add items before placing an order.");
      return;
    }
    try {
      // The server works out prices and the total itself.
      await api.post("/add-order", {
        products: cartItems.map((item) => ({ product: item.id, quantity: item.quantity })),
      });
      setCartItems([]);
      alert("Your order has been placed. Please wait for confirmation from the merchant.");
      fetchOrders();
    } catch (error) {
      alert(errorMessage(error, "Error placing order. Please try again."));
    }
  };

  return (
    <div>
      <div className="sort-controls">
        <label>
          Sort by:
          <select value={sortCriteria} onChange={(e) => setSortCriteria(e.target.value)}>
            <option value="productName">Name</option>
            <option value="productType">Type</option>
            <option value="productPrice">Price</option>
            <option value="quantity">Quantity</option>
          </select>
        </label>
        <label>
          Order:
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
      </div>
      <div className="container">
        <div className="product-list-container">
          <h1>Product Listings</h1>
          <div className="product-cards">
            {sortedProducts.map((product) => (
              <div key={product._id} className="product-card">
                <div className="image-wrapper">
                  <img src={product.imgURL} alt={product.productName} className="product-image" />
                </div>
                <div className="product-details">
                  <div className="product-name">
                    {product.productName} - ${product.productPrice}
                  </div>
                  <div>{product.productDesc}</div>
                  <div>Type: {product.productType}</div>
                  <div>In stock: {product.quantity}</div>
                  <button
                    className="add-to-cart-btn"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.quantity === 0}
                  >
                    {product.quantity === 0 ? "Out of stock" : "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="sidebar">
          <ShoppingCart items={cartItems} setItems={setCartItems} />
          <button className="place-order-btn" onClick={handlePlaceOrder}>
            Place Order
          </button>
          <OrderList orders={orders} onChange={fetchOrders} />
        </div>
      </div>
    </div>
  );
}

export default ProductList;
