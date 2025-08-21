// src/pages/ResetPassword.jsx
import { useMemo, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import styles from "./ResetPassword.module.css";

const ResetPassword = () => {
  const [formData, setFormData] = useState({ otp: "", newPassword: "" });
  const navigate = useNavigate();
  const email = useMemo(() => localStorage.getItem("resetEmail") || "", []);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users/reset-password", { ...formData, email });
      alert("Password reset successfully");
      localStorage.removeItem("resetEmail");
      navigate("/users/login");
    } catch (err) {
      alert(err.response?.data?.message || "Reset failed");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <h1>Reset Password</h1>
        <p>
          Enter the OTP sent to your email and choose a new, strong password to
          secure your account.
        </p>
        <svg
          className={styles.abstractArt}
          viewBox="0 0 200 200"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="60" cy="60" r="50" fill="#f6d365" opacity="0.15" />
          <rect x="110" y="40" width="60" height="60" rx="18" fill="#fff" opacity="0.13" />
          <polygon points="120,120 180,160 140,180" fill="#fda085" opacity="0.18" />
          <polyline
            points="30,170 80,130 120,170"
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            opacity="0.7"
          />
        </svg>
      </div>
      <div className={styles.rightSection}>
        <form className={styles.resetForm} onSubmit={handleReset}>
          <input
            type="text"
            name="otp"
            placeholder="Enter OTP"
            value={formData.otp}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="newPassword"
            placeholder="New Password (min 6 chars)"
            minLength={6}
            value={formData.newPassword}
            onChange={handleChange}
            required
          />
          <div className={styles.info}>
            Resetting for: <strong>{email || "your email"}</strong>
          </div>
          <button type="submit">Reset Password</button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
