import React, { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

const Profile = ({ user, onNavigate, onLogout }) => {
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [appUpdates, setAppUpdates] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    location: "",
    userType: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const userEmail = user?.email;

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (!userEmail) {
          console.log(' No user email available');
          return;
        }

        console.log(` Fetching user data for email: ${userEmail}`);
        
        const response = await fetch(`http://localhost:5000/api/user/email/${encodeURIComponent(userEmail)}`);
        
        if (response.ok) {
          const data = await response.json();
          console.log(" User data response:", data);

          if (data.success && data.user) {
            setFormData({
              fullName: data.user.fullName || "",
              username: data.user.username || "",
              email: data.user.email || "",
              location: data.user.location || "",
              userType: data.user.userType || "",
              currentPassword: "",
              newPassword: "",
              confirmPassword: "",
            });

            const prefs = data.user.preferences || {};
            setPriceAlerts(prefs.priceAlerts ?? true);
            setAppUpdates(prefs.appUpdates ?? true);

            localStorage.setItem("user", JSON.stringify(data.user));
            console.log(" User data loaded successfully");
          } else {
            console.warn(" Failed to load user data:", data.message);
          }
        } else {
          console.error(' API response not ok');
        }
      } catch (err) {
        console.error(" Error fetching user data:", err);
      }
    };

    if (user && user.role !== "admin" && userEmail) {
      fetchUserData();
    } else if (user?.role === "admin") {
      onNavigate("login");
    }
  }, [user, userEmail, onNavigate]);

  const handleToggleChange = async (type) => {
    const newPriceAlerts = type === "priceAlerts" ? !priceAlerts : priceAlerts;
    const newAppUpdates = type === "appUpdates" ? !appUpdates : appUpdates;

    setPriceAlerts(newPriceAlerts);
    setAppUpdates(newAppUpdates);

    try {
      await fetch("http://localhost:5000/api/update-preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          priceAlerts: newPriceAlerts,
          appUpdates: newAppUpdates,
        }),
      });

      const storedUser = JSON.parse(localStorage.getItem("user")) || {};
      storedUser.preferences = {
        priceAlerts: newPriceAlerts,
        appUpdates: newAppUpdates,
      };
      localStorage.setItem("user", JSON.stringify(storedUser));
      
      console.log(" Preferences updated");
    } catch (error) {
      console.error("Error updating preferences:", error);
    }
  };


  const handleLogout = async () => {
    try {
      console.log('🚪 Logging out from Profile...');

      if (userEmail) {
        await fetch("http://localhost:5000/api/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: userEmail }),
        });
      }

      onLogout();
      
    } catch (error) {
      console.error(' Logout error:', error);
      onLogout();
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    if (formData.newPassword || formData.confirmPassword) {
      if (!formData.currentPassword) {
        alert("Please enter your current password before changing password.");
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        alert("New password and confirmation do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          username: formData.username,
          fullName: formData.fullName,
          location: formData.location,
          currentPassword: formData.newPassword ? formData.currentPassword : null,
          newPassword: formData.newPassword ? formData.newPassword : null,
        }),
      });

      const data = await response.json();
      console.log(" Update profile response:", data);

      if (data.success) {
        alert(" Profile updated successfully!");

        const updatedUser = {
          ...user,
          username: formData.username,
          fullName: formData.fullName,
          email: userEmail,
          location: formData.location,
          userType: data.user?.userType || user.userType,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));

        setFormData((prev) => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));

        window.dispatchEvent(new Event("storage"));
        setEditing(false);
      } else {
        alert(data.message || "Failed to update profile.");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Server error while updating profile.");
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    profilePage: {
      display: 'flex',
      minHeight: '100vh',
      background: '#fff',
      fontFamily: "'Poppins', sans-serif",
      color: '#333',
      position: 'relative'
    },
    sidebar: {
      width: isMobile ? '0' : '350px',
      backgroundColor: '#e0005a',
      color: 'white',
      display: isMobile ? 'none' : 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: isMobile ? '0' : '35px 18px',
      boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)',
      position: isMobile ? 'fixed' : 'fixed',
      top: 0,
      bottom: 0,
      left: 0,
      zIndex: 1000,
      overflow: 'auto'
    },
    sidebarTitle: {
      fontSize: isMobile ? '1.8em' : '2em',
      marginBottom: isMobile ? '25px' : '35px',
      fontWeight: 'bold',
      color: '#ffffff',
      display: isMobile ? 'none' : 'block'
    },
    sidebarButton: {
      background: 'transparent',
      border: 'none',
      color: 'white',
      fontSize: isMobile ? '1.2em' : '1.5em',
      padding: isMobile ? '15px 20px' : '20px 40px',
      margin: isMobile ? '15px 0' : '30px 0',
      width: '100%',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'background 0.2s ease',
      borderRadius: '8px',
      display: isMobile ? 'none' : 'block'
    },
    navActive: {
      background: 'rgba(255, 255, 255, 0.3)',
      fontWeight: 'bold'
    },
    mainContent: {
      marginLeft: isMobile ? 0 : '350px',
      flex: 1,
      overflowY: 'auto',
      padding: isMobile ? '20px 15px 80px' : '30px 45px',
      boxSizing: 'border-box',
      background: '#f8f9fa',
      minHeight: '100vh',
      width: '100%'
    },
    mobileNav: {
      display: isMobile ? 'flex' : 'none',
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: '#ffffff',
      padding: '8px 10px',
      justifyContent: 'space-around',
      alignItems: 'center',
      zIndex: 999,
      borderTop: '2px solid #e0005a',
      height: '60px',
      boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.1)'
    },
    mobileNavButton: {
      background: 'transparent',
      border: 'none',
      color: '#666',
      fontSize: '0.75em',
      padding: '8px 5px',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      borderRadius: '8px',
      flex: 1,
      margin: '0 2px',
      minHeight: '45px',
      transition: 'all 0.3s ease',
      fontWeight: '500'
    },
    mobileNavActive: {
      color: '#e0005a',
      backgroundColor: 'rgba(224, 0, 90, 0.1)',
      fontWeight: '600'
    },
    navIcon: {
      fontSize: '1.1em',
      marginBottom: '3px'
    },
    profileHeader: {
      background: '#e0005a',
      color: '#fff',
      textAlign: 'center',
      padding: isMobile ? '2rem 1rem 3rem' : '3rem 1rem 4rem',
      borderRadius: '15px',
      marginBottom: '20px',
      boxShadow: '0 4px 12px rgba(224, 0, 90, 0.2)'
    },
    profileHeaderH2: {
      fontSize: isMobile ? '1.3rem' : '1.6rem',
      margin: '0 0 10px 0',
      fontWeight: 600
    },
    profileHeaderP: {
      fontSize: isMobile ? '0.9rem' : '1rem',
      opacity: 0.95,
      margin: 0,
      color: '#ffffff'
    },
    profileCard: {
      background: '#fff',
      borderRadius: '15px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
      padding: isMobile ? '20px' : '25px',
      marginBottom: '25px'
    },
    profileCardH3: {
      fontSize: isMobile ? '1.1em' : '1.2em',
      fontWeight: 600,
      marginBottom: '20px',
      color: '#e0005a'
    },
    infoField: {
      marginBottom: '20px'
    },
    infoFieldLabel: {
      display: 'block',
      fontSize: isMobile ? '0.85em' : '0.9em',
      fontWeight: 500,
      marginBottom: '8px',
      color: '#555'
    },
    infoFieldInput: {
      width: '100%',
      padding: isMobile ? '10px 12px' : '12px 15px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: isMobile ? '0.9em' : '1em',
      backgroundColor: '#f9f9f9',
      boxSizing: 'border-box'
    },
    infoFieldInputReadOnly: {
      backgroundColor: '#f0f0f0',
      color: '#666'
    },
    toggleRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px'
    },
    toggleText: {
      flex: 1
    },
    toggleTitle: {
      fontSize: isMobile ? '0.9em' : '1em',
      fontWeight: 500,
      margin: '0 0 5px 0'
    },
    toggleSub: {
      fontSize: isMobile ? '0.8em' : '0.85em',
      color: '#666',
      margin: 0
    },
    switch: {
      position: 'relative',
      display: 'inline-block',
      width: '50px',
      height: '24px'
    },
    switchInput: {
      opacity: 0,
      width: 0,
      height: 0
    },
    slider: {
      position: 'absolute',
      cursor: 'pointer',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: '#ccc',
      borderRadius: '24px',
      transition: '0.3s'
    },
    sliderBefore: {
      position: 'absolute',
      content: '""',
      height: '18px',
      width: '18px',
      left: '3px',
      bottom: '3px',
      backgroundColor: 'white',
      borderRadius: '50%',
      transition: '0.3s'
    },
    switchInputChecked: {
      backgroundColor: '#e0005a'
    },
    sliderBeforeChecked: {
      transform: 'translateX(26px)'
    },
    noticeText: {
      color: '#888',
      marginTop: '10px',
      fontSize: isMobile ? '0.8em' : '0.9em',
      fontStyle: 'italic'
    },
    profileButtons: {
      display: 'flex',
      gap: '15px',
      marginTop: '20px'
    },
    saveBtn: {
      background: '#e0005a',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: isMobile ? '10px 20px' : '12px 25px',
      fontSize: isMobile ? '0.9em' : '1em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'background 0.2s ease',
      flex: 1
    },
    saveBtnHover: {
      background: '#c50050'
    },
    saveBtnDisabled: {
      background: '#ccc',
      cursor: 'not-allowed'
    },
    logoutCard: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: isMobile ? '1.5rem 1rem' : '2rem 1rem'
    },
    logoutBtn: {
      width: '100%',
      border: '2px solid #e0005a',
      background: 'none',
      color: '#e0005a',
      borderRadius: '8px',
      padding: isMobile ? '12px' : '15px',
      fontSize: isMobile ? '0.9em' : '1em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    logoutBtnHover: {
      background: '#e0005a',
      color: 'white'
    }
  };

  if (!user || user.role === 'admin') return null;

  return (
    <div style={styles.profilePage}>
      {}
      {!isMobile && (
        <aside style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>PORKCAST</h2>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate("dashboard")}
          >
            Dashboard
          </button>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate("predict")}
          >
            Predict
          </button>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate("alerts")}
          >
            Alerts
          </button>
          <button 
            style={{...styles.sidebarButton, ...styles.navActive}}
          >
            Profile
          </button>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <main style={styles.mainContent}>
        {/* Header Section */}
        <div style={styles.profileHeader}>
          <h2 style={styles.profileHeaderH2}>
            {formData.fullName || formData.username || user?.username || "User Profile"}
          </h2>
          <p style={styles.profileHeaderP}>
            {formData.userType || user?.userType || "Pig Farmer"}
          </p>
        </div>

        {/* Personal Information */}
        <div style={styles.profileCard}>
          <h3 style={styles.profileCardH3}>Personal Information</h3>

          <div style={styles.infoField}>
            <label style={styles.infoFieldLabel}>Username</label>
            <input
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              readOnly={!editing}
              style={{
                ...styles.infoFieldInput,
                ...(!editing ? styles.infoFieldInputReadOnly : {})
              }}
            />
          </div>

          <div style={styles.infoField}>
            <label style={styles.infoFieldLabel}>Full Name</label>
            <input 
              name="fullName"
              type="text"
              value={formData.fullName}  
              onChange={handleChange}
              readOnly={!editing}
              style={{
                ...styles.infoFieldInput,
                ...(!editing ? styles.infoFieldInputReadOnly : {})
              }}
            />
          </div>

          <div style={styles.infoField}>
            <label style={styles.infoFieldLabel}>Email</label>
            <input
              type="email"
              value={formData.email || user?.email || "user@example.com"}
              readOnly
              style={{
                ...styles.infoFieldInput,
                ...styles.infoFieldInputReadOnly
              }}
            />
          </div>

          <div style={styles.infoField}>
            <label style={styles.infoFieldLabel}>Location</label>
            <input
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              readOnly={!editing}
              style={{
                ...styles.infoFieldInput,
                ...(!editing ? styles.infoFieldInputReadOnly : {})
              }}
            />
          </div>

          {/* Password Update Section */}
          {editing && (
            <>
              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>Current Password</label>
                <input
                  name="currentPassword"
                  type="password"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Enter current password"
                  style={styles.infoFieldInput}
                />
              </div>

              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>New Password</label>
                <input
                  name="newPassword"
                  type="password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  style={styles.infoFieldInput}
                />
              </div>

              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>Confirm New Password</label>
                <input
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  style={styles.infoFieldInput}
                />
              </div>
            </>
          )}

          {/* Buttons */}
          <div style={styles.profileButtons}>
            {!editing ? (
              <button 
                style={styles.saveBtn}
                onClick={() => setEditing(true)}
              >
                Edit Profile
              </button>
            ) : (
              <button
                style={{
                  ...styles.saveBtn,
                  ...(loading ? styles.saveBtnDisabled : {})
                }}
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            )}
          </div>
        </div>

        {/* Notification Preferences */}
        <div style={styles.profileCard}>
          <h3 style={styles.profileCardH3}>Notification Preferences</h3>

          {/* Price Alerts */}
          <div style={styles.toggleRow}>
            <div style={styles.toggleText}>
              <p style={styles.toggleTitle}>Price Alerts</p>
              <p style={styles.toggleSub}>Get notified about price changes</p>
            </div>
            <label style={styles.switch}>
              <input
                type="checkbox"
                checked={priceAlerts}
                onChange={() => handleToggleChange("priceAlerts")}
                style={styles.switchInput}
              />
              <span style={{
                ...styles.slider,
                ...(priceAlerts ? styles.switchInputChecked : {})
              }}>
                <span style={{
                  ...styles.sliderBefore,
                  ...(priceAlerts ? styles.sliderBeforeChecked : {})
                }}></span>
              </span>
            </label>
          </div>

          {/* App Updates */}
          <div style={styles.toggleRow}>
            <div style={styles.toggleText}>
              <p style={styles.toggleTitle}>App Updates</p>
              <p style={styles.toggleSub}>Receive news and feature updates</p>
            </div>
            <label style={styles.switch}>
              <input
                type="checkbox"
                checked={appUpdates}
                onChange={() => handleToggleChange("appUpdates")}
                style={styles.switchInput}
              />
              <span style={{
                ...styles.slider,
                ...(appUpdates ? styles.switchInputChecked : {})
              }}>
                <span style={{
                  ...styles.sliderBefore,
                  ...(appUpdates ? styles.sliderBeforeChecked : {})
                }}></span>
              </span>
            </label>
          </div>

          {!priceAlerts && (
            <p style={styles.noticeText}>
               Price alerts are currently turned off. You won't see any alerts in your Alert page.
            </p>
          )}
        </div>

        {/* Logout Button */}
        <div style={{...styles.profileCard, ...styles.logoutCard}}>
          <button 
            style={styles.logoutBtn}
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION - ONLY SHOW ON MOBILE */}
      {isMobile && (
        <nav style={styles.mobileNav}>
          <button 
            style={styles.mobileNavButton}
            onClick={() => onNavigate('dashboard')}
          >
            <span style={styles.navIcon}></span>
            <span>Home</span>
          </button>
          <button 
            style={styles.mobileNavButton}
            onClick={() => onNavigate('predict')}
          >
            <span style={styles.navIcon}></span>
            <span>Predict</span>
          </button>
          <button 
            style={styles.mobileNavButton}
            onClick={() => onNavigate('alerts')}
          >
            <span style={styles.navIcon}></span>
            <span>Alerts</span>
          </button>
          <button 
            style={{...styles.mobileNavButton, ...styles.mobileNavActive}}
            onClick={() => onNavigate('profile')}
          >
            <span style={styles.navIcon}></span>
            <span>Profile</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default Profile;