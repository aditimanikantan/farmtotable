import React from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../api.js";
import "./NavBar.css";

function NavBar() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const isAdmin = user?.userType === "admin";

  const handleSignout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <img src="/ftb.png" alt="Farm-to-table Logo" className="navbar-logo" />
      <ul className="navbar-links">
        {user && (
          <>
            {isAdmin && (
              <li>
                <a href="#manage-users">Manage Users</a>
                <a href="#product-listing">Product List</a>
                <a href="#manage-orders">Manage Orders</a>
                <a href="#sales-report">Sales Report</a>
              </li>
            )}
            <li>
              <button className="signout-button" onClick={handleSignout}>
                Sign out
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default NavBar;
