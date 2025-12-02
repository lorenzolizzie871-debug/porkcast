import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import './Signup.css';
import logo from '../assets/porkcast-logo.png';

const Signup = ({ onNavigate, onSignupSuccess }) => {  // ✅ CHANGE TO onSignupSuccess
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // ✅ 1. CREATE USER WITH FIREBASE AUTH
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      const firebaseUser = userCredential.user;

      // ✅ 2. CREATE USER DOCUMENT IN FIRESTORE
      const userData = {
        fullName: formData.fullName,
        email: formData.email,
        role: 'user',
        hasProfile: false, // ✅ CRITICAL: Mark as incomplete profile
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), userData);

      console.log('✅ New user created:', formData.email);
      
      // ✅ 3. CALL onSignupSuccess - WILL REDIRECT TO LOGIN PAGE
      onSignupSuccess();

    } catch (error) {
      console.error('❌ Signup error:', error);
      if (error.code === 'auth/email-already-in-use') {
        setError('Email already exists. Please use a different email.');
      } else if (error.code === 'auth/invalid-email') {
        setError('Invalid email address.');
      } else if (error.code === 'auth/weak-password') {
        setError('Password is too weak.');
      } else {
        setError('Signup failed. Please try again.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Header Logo and Title */}
        <header className="app-header">
          <img src={logo} alt="Porkcast Logo" className="auth-logo" />
          <h1 className="app-title">PORKCAST</h1>
          <p className="app-subtitle">Smart Swine Price Predictions</p>
        </header>

        {/* Tabs */}
        <div className="auth-tabs">
          <span className="tab-inactive" onClick={() => onNavigate('login')}>Login</span>
          <span className="tab-active">Sign Up</span>
        </div>

        <form onSubmit={handleSignup} className="auth-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <h3>Full Name</h3>
            <input
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <h3>Email</h3>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <h3>Password</h3>
            <input
              type="password"
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <h3>Confirm Password</h3>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              required
            />
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="login-link">
          Already have an account?{' '}
          <span onClick={() => onNavigate('login')}>Login here</span>
        </p>
      </div>
    </div>
  );
};

export default Signup;