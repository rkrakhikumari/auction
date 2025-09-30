import React from "react";
import SellerDashboard from "./SellerDashboard";
import BuyersDashboard from "./BuyersDashboard";
import getUserFromToken from "../utils/auth";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const user = getUserFromToken();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!user) {
      alert("Please login first");
      navigate("/login");
    }
  }, [user, navigate]);

  if (!user) {
    return <p className="text-center mt-10">Redirecting to login...</p>;
  }

  if (user.role === "UserRole.seller" || user.role === "seller") {
    return <SellerDashboard />;
  }

  // Check for buyer role
  if (user.role === "UserRole.buyer" || user.role === "buyer") {
    return <BuyersDashboard />;
  }

  // Check for admin role
  if (user.role === "UserRole.admin" || user.role === "admin") {
    return <SellerDashboard />; // Admin can access seller dashboard
  }

  return <p className="text-center mt-10">Access denied or role not recognized.</p>;
}