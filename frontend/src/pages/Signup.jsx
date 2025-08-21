// src/pages/Signup.jsx
import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import styles from "./Signup.module.css";

const Signup = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", contactNumber: "" });
  const navigate = useNavigate();

  const handleChange = e => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        email: formData.email.trim().toLowerCase(),
      };
      // Backend signup now auto-sends OTP and sets isVerified:false
      const res = await api.post("/users/signup", payload);
      if (res?.data?.success) {
        localStorage.setItem("signupForm", JSON.stringify(payload)); // Save for verification step
        navigate("/users/verify-otp");
      } else {
        alert(res?.data?.message || "Signup failed");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Error sending OTP");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <h1>Style Starts Here</h1>
        <p>Join the trendsetters. Get personalized outfit recommendations and exclusive fashion tips.</p>
        <svg className={styles.abstractArt} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="60" r="50" fill="#fda085" opacity="0.15" />
          <rect x="110" y="40" width="60" height="60" rx="18" fill="#fff" opacity="0.13" />
          <polygon points="120,120 180,160 140,180" fill="#f6d365" opacity="0.18" />
          <polyline points="30,170 80,130 120,170" stroke="#fff" strokeWidth="3" fill="none" opacity="0.7" />
        </svg>
      </div>
      <div className={styles.rightSection}>
        <form className={styles.signupForm} onSubmit={handleSignup}>
          <input type="text" name="name" placeholder="Full Name" required onChange={handleChange} />
          <input type="email" name="email" placeholder="Email Address" required onChange={handleChange} />
          <input type="password" name="password" placeholder="Password" required onChange={handleChange} />
          <input type="text" name="contactNumber" placeholder="Contact Number" required onChange={handleChange} />
          <div className={styles.terms}>
            By signing up, you agree to our <a href="#" style={{color:'#fda085',textDecoration:'underline'}}>Terms of Service</a> & <a href="#" style={{color:'#fda085',textDecoration:'underline'}}>Privacy Policy</a>.
          </div>
          <button type="submit">Sign Up</button>
        </form>
      </div>
    </div>
  );
};

export default Signup;
