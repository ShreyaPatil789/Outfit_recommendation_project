// src/pages/ForgotPassword.jsx
import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import styles from "./ForgotPassword.module.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users/forgot-password", { email });
      localStorage.setItem("resetEmail", email);
      navigate("/users/reset-password");
    } catch (err) {
      alert(err.response?.data?.message || "Error sending OTP");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <h1>Forgot Password?</h1>
        <p>Enter your registered email address to receive a password reset OTP and regain access to your fashion dashboard.</p>
        <svg className={styles.abstractArt} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="60" r="50" fill="#fda085" opacity="0.15" />
          <rect x="110" y="40" width="60" height="60" rx="18" fill="#fff" opacity="0.13" />
          <polygon points="120,120 180,160 140,180" fill="#f6d365" opacity="0.18" />
          <polyline points="30,170 80,130 120,170" stroke="#fff" strokeWidth="3" fill="none" opacity="0.7" />
        </svg>
      </div>
      <div className={styles.rightSection}>
        <form className={styles.forgotForm} onSubmit={handleSendOtp}>
          <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required />
          <div className={styles.info}>
            You'll receive an OTP on your email if it matches our records.
          </div>
          <button type="submit">Send OTP</button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
