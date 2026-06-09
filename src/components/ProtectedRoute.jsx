import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");

  if (!token || !userString) {
    // Not logged in
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userString);
    
    // Check if role is allowed
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      // Role not authorized, clear token and redirect
      return <Navigate to="/login" replace />;
    }

    return children;
  } catch (err) {
    console.error("Auth check error:", err);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;
