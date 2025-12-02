import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import './Login.css';
import logo from '../assets/porkcast-logo.png';

const Login = ({ onNavigate, onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ Fixed admin credentials
  const ADMIN_ACCOUNT = {
    email: 'admin@porkcast.com',
    password: 'admin123',
    role: 'admin'
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // ✅ Check if credentials match the admin account (local fallback)
      if (
        formData.email === ADMIN_ACCOUNT.email &&
        formData.password === ADMIN_ACCOUNT.password
      ) {
        const adminUser = {
          id: 'default-admin',
          fullName: 'System Administrator',
          email: ADMIN_ACCOUNT.email,
          role: ADMIN_ACCOUNT.role,
          hasProfile: true
        };

        localStorage.setItem("user", JSON.stringify(adminUser));
        setLoading(false);
        onLoginSuccess(adminUser);
        return;
      }

      // ✅ USE FIREBASE AUTH FOR REGULAR USERS
      const userCredential = await signInWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      const firebaseUser = userCredential.user;

      // ✅ GET USER DATA FROM FIRESTORE
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const userData = userDoc.data();
        const userWithRole = {
          id: firebaseUser.uid,
          email: firebaseUser.email,
          ...userData,
          role: userData?.role || 'user',
          hasProfile: userData?.hasProfile || false,
        };

        // ✅ SAVE TO LOCALSTORAGE
        localStorage.setItem("user", JSON.stringify(userWithRole));

        console.log('✅ Login successful:', userWithRole);
        
        // ✅ Redirect depending on profile completion
        onLoginSuccess(userWithRole);
      } else {
        // ✅ IF FIRESTORE DOC DOESN'T EXIST, CREATE BASIC USER OBJECT
        const basicUser = {
          id: firebaseUser.uid,
          email: firebaseUser.email,
          fullName: firebaseUser.displayName || 'User',
          role: 'user',
          hasProfile: false,
        };

        localStorage.setItem("user", JSON.stringify(basicUser));
        console.log('✅ Login successful (basic user):', basicUser);
        onLoginSuccess(basicUser);
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      
      // ✅ IMPROVED ERROR HANDLING
      if (error.code === 'auth/invalid-credential') {
        setMessage('Invalid email or password. Please check your credentials.');
      } else if (error.code === 'auth/user-not-found') {
        setMessage('No account found with this email address.');
      } else if (error.code === 'auth/wrong-password') {
        setMessage('Incorrect password. Please try again.');
      } else if (error.code === 'auth/invalid-email') {
        setMessage('Invalid email format. Please check your email address.');
      } else if (error.code === 'auth/too-many-requests') {
        setMessage('Too many failed login attempts. Please try again later.');
      } else if (error.code === 'auth/network-request-failed') {
        setMessage('Network error. Please check your internet connection.');
      } else {
        setMessage('Login failed. Please try again.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <img src={logo} alt="Porkcast Logo" className="login-logo" />
          <h1 className="login-title">PORKCAST</h1>
          <p className="login-subtitle">Smart Swine Price Predictions</p>
        </div>

        <div className="login-tabs">
          <button className="tab active">Login</button>
          <button className="tab" onClick={() => onNavigate('signup')}>
            Sign Up
          </button>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
          </div>

          {message && (
            <p className={`login-message ${message.includes('successful') ? 'success' : 'error'}`}>
              {message}
            </p>
          )}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="login-footer">
          Don't have an account?{' '}
          <span onClick={() => onNavigate('signup')}>Sign up here</span>
        </div>
      </div>
    </div>
  );
};

export default Login;