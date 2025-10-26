import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Signup from "./pages/Signup";
import Landing from "./pages/Landing";
import VerifyOtp from "./pages/VerifyOtp";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Preferences from "./pages/Preferences";
import Recommendations from "./pages/Recommendations";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/users/signup" element={<Signup />} />
        <Route path="/users/verify-otp" element={<VerifyOtp />} />
        <Route path="/users/login" element={<Login />} />
        <Route path="/users/forgot-password" element={<ForgotPassword />} />
        <Route path="/users/reset-password" element={<ResetPassword />} />
        <Route
          path="/preferences"
          element={
            <ProtectedRoute>
              <Preferences />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <Recommendations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        {/* Aliases to support old paths */}
        <Route path="/forgot-password" element={<Navigate to="/users/forgot-password" replace />} />
        <Route path="/reset-password" element={<Navigate to="/users/reset-password" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

