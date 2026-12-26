import React from "react";
import "./Shop.css";

function ShoppingCart({ items, setItems }) {
  const totalPrice = items.reduce((total, item) => total + item.quantity * item.price, 0);

  // Remove one unit; drop the item when it reaches zero.
  const handleRemoveItem = (itemId) => {
    setItems(
      items
        .map((item) => (item.id === itemId ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  return (
    <div className="shopping-cart-container">
      <h1>Shopping Cart</h1>
      <p className="total-price">Total Price: ${totalPrice.toFixed(2)}</p>
      <ul className="cart-items">
        {items.map((item) => (
          <li key={item.id}>
            {item.name} - {item.quantity} x ${item.price} = ${(item.quantity * item.price).toFixed(2)}
            <button className="remove-item-btn" onClick={() => handleRemoveItem(item.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ShoppingCart;
