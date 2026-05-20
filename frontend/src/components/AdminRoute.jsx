import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";
import toast from "react-hot-toast";
import { useEffect } from "react";

export default function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();

  useEffect(() => {
    if (!loading && user && !isAdmin) {
      toast.error("Admin access only");
    }
  }, [loading, user, isAdmin]);

  if (loading) return <LoadingSpinner message="Checking permissions..." />;

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
