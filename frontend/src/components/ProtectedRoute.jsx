// src/components/ProtectedRoute.jsx
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem("token");

  if (!token) {
    // Not logged in: redirect to login and preserve intended path
    return <Navigate to="/users/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
