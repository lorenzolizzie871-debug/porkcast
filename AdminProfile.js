import React, { useState, useEffect } from "react";

const AdminProfile = ({ user, onNavigate }) => {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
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

  useEffect(() => {
    let isMounted = true;
    setError("");
    
    const getStoredUser = () => {
      return (
        user ||
        JSON.parse(localStorage.getItem("user")) ||
        JSON.parse(localStorage.getItem("adminUser"))
      );
    };

    const savedUser = getStoredUser();

    if (!savedUser || (!savedUser.id && !savedUser._id)) {
      setError("No user data found. Please log in again.");
      return;
    }

    const fetchAdminData = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/admin/${savedUser._id || savedUser.id}`
        );
        const data = await res.json();

        if (isMounted) {
          if (data.success && data.admin) {
            localStorage.setItem("user", JSON.stringify(data.admin));
            localStorage.setItem("adminUser", JSON.stringify(data.admin));

            setFormData({
              fullName: data.admin.fullName || "",
              email: data.admin.email || "",
              currentPassword: "",
              newPassword: "",
              confirmPassword: "",
            });
          } else {
            setFormData({
              fullName: savedUser.fullName || "",
              email: savedUser.email || "",
              currentPassword: "",
              newPassword: "",
              confirmPassword: "",
            });
          }
        }
      } catch (err) {
        console.error(" Error fetching admin data:", err);
        if (isMounted) {
          setFormData({
            fullName: savedUser.fullName || "",
            email: savedUser.email || "",
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          });
        }
      }
    };

    fetchAdminData();

    const handleUserUpdate = (e) => {
      const updatedUser = e.detail;
      if (updatedUser?.email && isMounted) {
        localStorage.setItem("user", JSON.stringify(updatedUser));
        localStorage.setItem("adminUser", JSON.stringify(updatedUser));
        setFormData({
          ...formData,
          fullName: updatedUser.fullName,
          email: updatedUser.email,
        });
      }
    };

    const handleStorageChange = () => {
      const updatedUser = getStoredUser();
      if (updatedUser?.email && isMounted) {
        setFormData({
          fullName: updatedUser.fullName,
          email: updatedUser.email,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    };

    window.addEventListener("userUpdated", handleUserUpdate);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      isMounted = false;
      window.removeEventListener("userUpdated", handleUserUpdate);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async () => {
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      alert(" New passwords do not match.");
      return;
    }

    const storedUser = user || JSON.parse(localStorage.getItem("user"));

    try {
      const res = await fetch("http://localhost:5000/api/admin/updateProfile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: storedUser._id || storedUser.id,
          fullName: formData.fullName,
          email: formData.email,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert(" Profile updated successfully!");
        setEditing(false);

        const storedUser = JSON.parse(localStorage.getItem("user")) || {};
        const updatedUser = {
          ...storedUser,
          fullName: data.updatedAdmin.fullName,
          email: data.updatedAdmin.email,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));
        localStorage.setItem("adminUser", JSON.stringify(updatedUser));

        setFormData({
          ...formData,
          fullName: updatedUser.fullName,
          email: updatedUser.email,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });

        if (typeof window !== "undefined") {
          const event = new CustomEvent("userUpdated", { detail: updatedUser });
          window.dispatchEvent(event);
        }

        if (typeof onNavigate === "function") onNavigate("profile");
      } else {
        alert(` ${data.message}`);
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Failed to update profile. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      const storedUser =
        user ||
        JSON.parse(localStorage.getItem("user")) ||
        JSON.parse(localStorage.getItem("adminUser"));

      if (storedUser && storedUser.email) {
        await fetch("http://localhost:5000/api/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: storedUser.email,
            role: storedUser.role || "admin",
          }),
        });
        console.log("Logout API call successful");
      } else {
        console.warn("No user found for logout API call");
      }
    } catch (error) {
      console.error("Logout API call failed:", error);
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("adminUser");
      localStorage.removeItem("token");
      localStorage.removeItem("authToken");
      sessionStorage.clear();
      
      if (typeof onNavigate === "function") {
        onNavigate("login");
      } else {
        window.location.href = "/login";
      }
    }
  };

  const styles = {
    adminProfilePage: {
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
    // MOBILE NAVIGATION - ONLY SHOW ON MOBILE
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
      fontSize: isMobile ? '1.4rem' : '1.6rem',
      fontWeight: 600,
      marginBottom: '10px',
      color: '#ffffff'
    },
    profileHeaderP: {
      fontSize: isMobile ? '0.9rem' : '1rem',
      color: '#ffffff',
      opacity: 0.95,
      margin: 0
    },
    profileContent: {
      marginTop: isMobile ? '-40px' : '-50px',
      position: 'relative',
      zIndex: 2,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    },
    profileCard: {
      background: '#fff',
      borderRadius: '15px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
      padding: isMobile ? '25px 20px' : '35px 40px',
      marginBottom: isMobile ? '20px' : '25px',
      width: isMobile ? '100%' : '90%',
      maxWidth: isMobile ? '100%' : '900px',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
    },
    profileCardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)'
    },
    profileCardH3: {
      fontSize: isMobile ? '1.2em' : '1.4em',
      fontWeight: 600,
      marginBottom: isMobile ? '20px' : '25px',
      color: '#e0005a',
      textAlign: 'center'
    },
    formContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: isMobile ? '18px' : '22px',
      width: '100%'
    },
    infoField: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%'
    },
    infoFieldLabel: {
      fontSize: isMobile ? '0.95em' : '1.05em',
      fontWeight: 500,
      marginBottom: isMobile ? '8px' : '10px',
      color: '#555'
    },
    // 🆕 UPDATED: Wider input fields
    infoFieldInput: {
      width: '100%',
      padding: isMobile ? '12px 15px' : '14px 18px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: isMobile ? '1em' : '1.05em',
      backgroundColor: '#f9f9f9',
      outline: 'none',
      transition: 'all 0.2s ease',
      boxSizing: 'border-box',
      fontFamily: "'Poppins', sans-serif"
    },
    infoFieldInputReadOnly: {
      backgroundColor: '#f0f0f0',
      color: '#666',
      cursor: 'not-allowed'
    },
    infoFieldInputFocus: {
      borderColor: '#e0005a',
      boxShadow: '0 0 0 3px rgba(224, 0, 90, 0.1)'
    },
    // 🆕 UPDATED: Better button styles
    saveBtn: {
      background: '#e0005a',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: isMobile ? '14px' : '16px',
      fontSize: isMobile ? '1em' : '1.1em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      width: '100%',
      marginTop: '15px',
      fontFamily: "'Poppins', sans-serif"
    },
    saveBtnHover: {
      background: '#c50050',
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 15px rgba(224, 0, 90, 0.3)'
    },
    // 🆕 UPDATED: Better logout card
    logoutCard: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: isMobile ? '25px 20px' : '35px 40px',
      width: isMobile ? '100%' : '90%',
      maxWidth: isMobile ? '100%' : '900px'
    },
    logoutBtn: {
      width: '100%',
      background: '#e0005a',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: isMobile ? '14px' : '16px',
      fontSize: isMobile ? '1em' : '1.1em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 3px 10px rgba(224, 0, 90, 0.3)',
      fontFamily: "'Poppins', sans-serif"
    },
    logoutBtnHover: {
      background: '#c50050',
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(224, 0, 90, 0.4)'
    },
    errorCard: {
      background: '#fff',
      borderRadius: '15px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
      padding: isMobile ? '25px 20px' : '35px 40px',
      marginBottom: isMobile ? '20px' : '25px',
      textAlign: 'center',
      width: isMobile ? '100%' : '90%',
      maxWidth: isMobile ? '100%' : '900px'
    },
    errorText: {
      color: 'crimson',
      fontSize: isMobile ? '1em' : '1.1em',
      fontWeight: 600,
      margin: 0
    }
  };

  if (error) {
    return (
      <div style={styles.adminProfilePage}>
        {/* SIDEBAR NAVIGATION - ONLY ON DESKTOP */}
        {!isMobile && (
          <aside style={styles.sidebar}>
            <h2 style={styles.sidebarTitle}>PORKCAST</h2>
            <button 
              style={styles.sidebarButton} 
              onClick={() => onNavigate("admin")}
            >
              Dashboard
            </button>
            <button 
              style={styles.sidebarButton} 
              onClick={() => onNavigate("predict")}
            >
              Predictions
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

        <main style={styles.mainContent}>
          <div style={styles.profileContent}>
            <div style={styles.errorCard}>
              <h3 style={styles.errorText}>{error}</h3>
            </div>
            <div style={{...styles.profileCard, ...styles.logoutCard}}>
              <button 
                style={styles.logoutBtn}
                onClick={handleLogout}
                onMouseEnter={(e) => {
                  e.target.style.background = styles.logoutBtnHover.background;
                  e.target.style.transform = styles.logoutBtnHover.transform;
                  e.target.style.boxShadow = styles.logoutBtnHover.boxShadow;
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = styles.logoutBtn.background;
                  e.target.style.transform = 'none';
                  e.target.style.boxShadow = styles.logoutBtn.boxShadow;
                }}
              >
                Log Out
              </button>
            </div>
          </div>
        </main>

        {/* MOBILE BOTTOM NAVIGATION - ONLY SHOW ON MOBILE */}
        {isMobile && (
          <nav style={styles.mobileNav}>
            <button 
              style={styles.mobileNavButton}
              onClick={() => onNavigate('admin')}
            >
              <span style={styles.navIcon}></span>
              <span>Dashboard</span>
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
            >
              <span style={styles.navIcon}></span>
              <span>Profile</span>
            </button>
          </nav>
        )}
      </div>
    );
  }

  return (
    <div style={styles.adminProfilePage}>
      {/* SIDEBAR NAVIGATION - ONLY ON DESKTOP */}
      {!isMobile && (
        <aside style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>PORKCAST</h2>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate("admin")}
          >
            Dashboard
          </button>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate("predict")}
          >
            Predictions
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
        {/* HEADER */}
        <div style={styles.profileHeader}>
          <h2 style={styles.profileHeaderH2}>{formData.fullName}</h2>
          <p style={styles.profileHeaderP}>Administrator</p>
        </div>

        {/* PROFILE CONTENT */}
        <div style={styles.profileContent}>
          {/* PERSONAL INFORMATION CARD */}
          <div 
            style={styles.profileCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = styles.profileCardHover.transform;
              e.currentTarget.style.boxShadow = styles.profileCardHover.boxShadow;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = styles.profileCard.boxShadow;
            }}
          >
            <h3 style={styles.profileCardH3}>Personal Information</h3>

            <div style={styles.formContainer}>
              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  readOnly={!editing}
                  style={{
                    ...styles.infoFieldInput,
                    ...(!editing ? styles.infoFieldInputReadOnly : {})
                  }}
                  onFocus={(e) => {
                    if (editing) {
                      e.target.style.borderColor = styles.infoFieldInputFocus.borderColor;
                      e.target.style.boxShadow = styles.infoFieldInputFocus.boxShadow;
                    }
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = styles.infoFieldInput.borderColor;
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  readOnly={!editing}
                  style={{
                    ...styles.infoFieldInput,
                    ...(!editing ? styles.infoFieldInputReadOnly : {})
                  }}
                  onFocus={(e) => {
                    if (editing) {
                      e.target.style.borderColor = styles.infoFieldInputFocus.borderColor;
                      e.target.style.boxShadow = styles.infoFieldInputFocus.boxShadow;
                    }
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = styles.infoFieldInput.borderColor;
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  placeholder="Enter current password"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  readOnly={!editing}
                  style={{
                    ...styles.infoFieldInput,
                    ...(!editing ? styles.infoFieldInputReadOnly : {})
                  }}
                  onFocus={(e) => {
                    if (editing) {
                      e.target.style.borderColor = styles.infoFieldInputFocus.borderColor;
                      e.target.style.boxShadow = styles.infoFieldInputFocus.boxShadow;
                    }
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = styles.infoFieldInput.borderColor;
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  placeholder="********"
                  value={formData.newPassword}
                  onChange={handleChange}
                  readOnly={!editing}
                  style={{
                    ...styles.infoFieldInput,
                    ...(!editing ? styles.infoFieldInputReadOnly : {})
                  }}
                  onFocus={(e) => {
                    if (editing) {
                      e.target.style.borderColor = styles.infoFieldInputFocus.borderColor;
                      e.target.style.boxShadow = styles.infoFieldInputFocus.boxShadow;
                    }
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = styles.infoFieldInput.borderColor;
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div style={styles.infoField}>
                <label style={styles.infoFieldLabel}>Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="********"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  readOnly={!editing}
                  style={{
                    ...styles.infoFieldInput,
                    ...(!editing ? styles.infoFieldInputReadOnly : {})
                  }}
                  onFocus={(e) => {
                    if (editing) {
                      e.target.style.borderColor = styles.infoFieldInputFocus.borderColor;
                      e.target.style.boxShadow = styles.infoFieldInputFocus.boxShadow;
                    }
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = styles.infoFieldInput.borderColor;
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              {!editing ? (
                <button 
                  style={styles.saveBtn}
                  onClick={() => setEditing(true)}
                  onMouseEnter={(e) => {
                    e.target.style.background = styles.saveBtnHover.background;
                    e.target.style.transform = styles.saveBtnHover.transform;
                    e.target.style.boxShadow = styles.saveBtnHover.boxShadow;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = styles.saveBtn.background;
                    e.target.style.transform = 'none';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  Edit Information
                </button>
              ) : (
                <button 
                  style={styles.saveBtn}
                  onClick={handleSave}
                  onMouseEnter={(e) => {
                    e.target.style.background = styles.saveBtnHover.background;
                    e.target.style.transform = styles.saveBtnHover.transform;
                    e.target.style.boxShadow = styles.saveBtnHover.boxShadow;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = styles.saveBtn.background;
                    e.target.style.transform = 'none';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  Save Changes
                </button>
              )}
            </div>
          </div>

          {/* LOGOUT CARD */}
          <div style={{...styles.profileCard, ...styles.logoutCard}}>
            <button 
              style={styles.logoutBtn}
              onClick={handleLogout}
              onMouseEnter={(e) => {
                e.target.style.background = styles.logoutBtnHover.background;
                e.target.style.transform = styles.logoutBtnHover.transform;
                e.target.style.boxShadow = styles.logoutBtnHover.boxShadow;
              }}
              onMouseLeave={(e) => {
                e.target.style.background = styles.logoutBtn.background;
                e.target.style.transform = 'none';
                e.target.style.boxShadow = styles.logoutBtn.boxShadow;
              }}
            >
              Log Out
            </button>
          </div>
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION - ONLY SHOW ON MOBILE */}
      {isMobile && (
        <nav style={styles.mobileNav}>
          <button 
            style={styles.mobileNavButton}
            onClick={() => onNavigate('admin')}
          >
            <span style={styles.navIcon}></span>
            <span>Dashboard</span>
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
          >
            <span style={styles.navIcon}></span>
            <span>Profile</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default AdminProfile;