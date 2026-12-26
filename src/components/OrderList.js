import React from "react";
import api, { errorMessage } from "../api.js";

function OrderList({ orders, onChange }) {
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      await api.delete(`/orders/${orderId}`);
      alert("Order cancelled successfully!");
      onChange?.();
    } catch (error) {
      alert(errorMessage(error, "Error cancelling order. Please try again."));
    }
  };

  if (!orders) {
    return <div className="order-list">Loading orders...</div>;
  }
  if (orders.length === 0) {
    return <div className="order-list">No orders yet.</div>;
  }

  return (
    <div className="order-list">
      <h2>Orders ({orders.length})</h2>
      <ul>
        {orders.map((order) => (
          <li key={order._id}>
            <div className="order-info">
              <h3>Order {order._id}</h3>
              <p>Status: {order.status}</p>
              <ul>
                {order.products.map((item, index) => (
                  <li key={item.product?._id || index}>
                    {item.product?.productName || "Removed product"} - ${item.productPrice} x {item.quantity}
                  </li>
                ))}
              </ul>
              <p>Total: ${order.totalAmount.toFixed(2)}</p>
              {!order.confirmedByMerchant && (
                <button className="cancel-order-btn" onClick={() => handleCancelOrder(order._id)}>
                  Cancel Order
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default OrderList;
