import React, { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import "./SetupProfile.css";
import logo from "../assets/porkcast-logo.png";

const SetupProfile = ({ user, onComplete }) => {
  const userId = user?.id || user?.uid;

  const [formData, setFormData] = useState({
    username: "",
    location: "",
    userType: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username || !formData.location || !formData.userType) {
      setMessage("⚠️ Please fill in all fields");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      console.log("🔄 Saving profile to Firestore...");
      
      // ✅ UPDATE FIRESTORE
      const userDocRef = doc(db, "users", userId);
      await setDoc(userDocRef, {
        username: formData.username,
        location: formData.location,
        userType: formData.userType,
        role: "user",
        hasProfile: true,
        email: user.email,
        fullName: user.fullName || formData.username,
        profileCompletedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      console.log("✅ Firestore updated successfully");

      setMessage("✅ Profile setup complete! Redirecting...");
      
      // ✅ REDIRECT TO DASHBOARD
      setTimeout(() => {
        const updatedUser = {
          id: userId,
          email: user.email,
          username: formData.username,
          location: formData.location,
          userType: formData.userType,
          role: "user",
          hasProfile: true,
          fullName: user.fullName || formData.username
        };
        
        console.log("🎯 Redirecting to DASHBOARD");
        onComplete(updatedUser);
      }, 1500);

    } catch (err) {
      console.error("❌ Setup profile error:", err);
      setMessage("⚠️ Error saving profile. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="setup-container">
      <div className="setup-card">
        <img src={logo} alt="Porkcast Logo" className="setup-logo" />
        <h1>Welcome to PORKCAST</h1>
        <p>Complete your profile to get started</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              placeholder="Enter your location (e.g. Victoria, Oriental Mindoro)"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              name="userType"
              value={formData.userType}
              onChange={handleChange}
              required
            >
              <option value="">Select your role</option>
              <option value="Farmer">Farmer</option>
              <option value="Supplier">Supplier</option>
              <option value="Breeder">Breeder</option>
              <option value="Buyer">Buyer</option>
            </select>
          </div>

          {message && (
            <p className={`status-message ${message.includes('✅') ? 'success' : 'error'}`}>
              {message}
            </p>
          )}

          <button 
            type="submit" 
            className="setup-btn" 
            disabled={loading}
          >
            {loading ? "Saving..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetupProfile;