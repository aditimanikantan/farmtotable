import React, { useState } from "react";
import api, { errorMessage } from "../api.js";
import "./AddProductModal.css";

// Must match PRODUCT_TYPES in models/product.js
const PRODUCT_TYPES = [
  "Crops",
  "Poultry",
  "Fruits",
  "Vegetables",
  "Dairy Products",
  "Grains and Legumes",
  "Herbs and Spices",
];

const EMPTY = { productName: "", productType: PRODUCT_TYPES[0], productPrice: "", productDesc: "", quantity: "", imgURL: "" };

function AddProductModal({ isOpen, onClose, onAddProduct }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/add-product", {
        ...form,
        productPrice: parseFloat(form.productPrice),
        quantity: parseInt(form.quantity, 10),
      });
      setForm(EMPTY);
      setError("");
      onAddProduct?.();
      onClose();
    } catch (err) {
      setError(errorMessage(err, "Error adding product"));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Add New Product</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Name:
            <input type="text" value={form.productName} onChange={update("productName")} required />
          </label>
          <label>
            Type:
            <select value={form.productType} onChange={update("productType")}>
              {PRODUCT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label>
            Price:
            <input type="number" step="0.01" min="0" value={form.productPrice} onChange={update("productPrice")} required />
          </label>
          <label>
            Description:
            <textarea value={form.productDesc} onChange={update("productDesc")} required />
          </label>
          <label>
            Quantity:
            <input type="number" min="0" value={form.quantity} onChange={update("quantity")} required />
          </label>
          <label>
            Image URL:
            <input type="text" value={form.imgURL} onChange={update("imgURL")} required />
          </label>
          {error && <div className="error-message">{error}</div>}
          <div className="button-container">
            <button id="submit-button" type="submit">
              Add Product
            </button>
            <button id="cancel-button" type="button" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProductModal;
