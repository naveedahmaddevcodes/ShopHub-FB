import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../../features/auth/authSlice";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const user = useSelector(selectCurrentUser);
  const storedUser =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user") || "null")
      : null;
  const effectiveUser = user || storedUser;

  if (!effectiveUser) {
    return <Navigate to="/login" replace />;
  }

  if (
    adminOnly &&
    effectiveUser.role !== "admin" &&
    effectiveUser.role !== "Admin" &&
    effectiveUser.role !== "superadmin"
  ) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
