// src/components/ProtectedRoute.js
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../api.js";

const ProtectedRoute = ({ element: Element }) => {
  return getCurrentUser() ? <Element /> : <Navigate to="/" />;
};

const AdminRoute = ({ element: Element }) => {
  return getCurrentUser()?.userType === "admin" ? <Element /> : <Navigate to="/" />;
};

export { ProtectedRoute, AdminRoute };
