import React, { useState, useEffect, useMemo, useCallback } from "react";
import api, { errorMessage } from "../api.js";
import "./AdminDashboard.css";
import UserList from "../components/UserList.js";
import OrderList from "../components/AdminOrdersList.js";
import SalesReport from "../components/SalesReport.js";
import ProductTableRow from "../components/ProductTable.js";
import AddProductModal from "../components/AddProductModal.js";

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [sortCriteria, setSortCriteria] = useState("productName");
  const [sortOrder, setSortOrder] = useState("asc");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      const valueA = a[sortCriteria];
      const valueB = b[sortCriteria];
      if (typeof valueA === "string" && typeof valueB === "string") {
        return sortOrder === "asc" ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
      }
      return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
    });
  }, [products, sortCriteria, sortOrder]);

  const handleEditProduct = async (productId, newProductData) => {
    try {
      const response = await api.put(`/products/${productId}`, newProductData);
      setProducts(products.map((p) => (p._id === productId ? response.data.updatedProduct : p)));
    } catch (error) {
      alert(errorMessage(error, "Error updating product"));
    }
  };

  return (
    <div className="admin-dashboard">
      <h1 id="manage-users">Admin Dashboard</h1>
      <div className="section-name">
        <h2>Manage Users</h2>
        <UserList />
      </div>
      <br id="product-listing"></br>
      <div className="section-name">
        <h2>Product Listings</h2>

        <div className="sort-controls" id="admin-sort-product">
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
        <table className="product-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Price</th>
              <th>Description</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedProducts.map((product) => (
              <ProductTableRow key={product._id} product={product} onEditProduct={handleEditProduct} />
            ))}
          </tbody>
        </table>
        <br></br>
        <button className="productlisting-button" id="addproduct" onClick={() => setIsModalOpen(true)}>
          Add Product
        </button>
      </div>
      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddProduct={fetchProducts}
      />
      <br id="manage-orders"></br>
      <div className="section-name">
        <h2>Manage Orders</h2>
        <OrderList onChange={fetchProducts} />
      </div>
      <br id="sales-report"></br>
      <div className="section-name">
        <h2>Sales Report</h2>
        <SalesReport />
      </div>
    </div>
  );
}

export default AdminDashboard;
