import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const isAuth = localStorage.getItem("crisisAuth") === "1";
  if (!isAuth) return <Navigate to="/login" replace />;
  return children;
}
