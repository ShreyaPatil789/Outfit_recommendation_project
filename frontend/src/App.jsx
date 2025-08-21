import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Signup from "./pages/Signup";
import Landing from "./pages/Landing";
import VerifyOtp from "./pages/VerifyOtp";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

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
        {/* Aliases to support old paths */}
        <Route path="/forgot-password" element={<Navigate to="/users/forgot-password" replace />} />
        <Route path="/reset-password" element={<Navigate to="/users/reset-password" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
