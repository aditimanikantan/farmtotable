import React, { useState, useEffect, useCallback } from "react";
import api, { errorMessage } from "../api.js";
import "./AdminOrdersList.css";

function OrderList({ onChange }) {
  const [orders, setOrders] = useState([]);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await api.get("/orders");
      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleConfirmOrder = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}`, { confirmedByMerchant: true, status: "Delivered" });
      await fetchOrders();
      onChange?.(); // stock levels changed
    } catch (error) {
      alert(errorMessage(error, "Error confirming order"));
    }
  };

  return (
    <div className="table-container">
      <h2>Order List</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>User</th>
            <th>Products</th>
            <th>Total Amount</th>
            <th>Status</th>
            <th>Payment Method</th>
            <th>Confirmed By Merchant</th>
            <th>Order Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id}>
              <td>{order._id}</td>
              <td>
                {order.user
                  ? `${order.user.firstName} ${order.user.lastName} (${order.user.email})`
                  : "Deleted user"}
              </td>
              <td>
                <ul>
                  {order.products.map((item, index) => (
                    <li key={item.product?._id || index}>
                      {`${item.product?.productName || "Removed product"} - ${item.quantity} - $${item.productPrice}`}
                    </li>
                  ))}
                </ul>
              </td>
              <td>${order.totalAmount.toFixed(2)}</td>
              <td>{order.status}</td>
              <td>{order.paymentMethod}</td>
              <td>{order.confirmedByMerchant ? "Yes" : "No"}</td>
              <td>{new Date(order.createdAt).toLocaleString()}</td>
              <td>
                {!order.confirmedByMerchant && (
                  <button onClick={() => handleConfirmOrder(order._id)}>Confirm Order</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrderList;
