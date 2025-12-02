import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

const UserAlerts = ({ user, onNavigate }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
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
    fetchVisibleAlerts();
  }, []);

  const fetchVisibleAlerts = async () => {
    try {
      console.log("📡 Fetching VISIBLE alerts for user...");
      setLoading(true);

      const visibleQuery = query(
        collection(db, "alerts"), 
        where("active", "==", true),
        where("visibleToUsers", "==", true)
      );
      
      const querySnapshot = await getDocs(visibleQuery);
      const visibleAlerts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: "price_target"
      }));

      console.log("👁️ Visible alerts:", visibleAlerts);
      
      const formattedAlerts = visibleAlerts.map((alert) => ({
        id: alert.id,
        hogType: alert.hogType,
        location: alert.location,
        condition: `${alert.condition} ₱${alert.targetPrice}/kg`,
        targetPrice: alert.targetPrice,
        date: alert.date,
        type: "price_target",
        source: "Admin Price Target",
        status: "Active",
        createdAt: alert.createdAt,
        adminName: alert.adminName || "System Admin"
      }));

      console.log(" Formatted visible alerts:", formattedAlerts);
      setAlerts(formattedAlerts);

    } catch (error) {
      console.error("Error fetching visible alerts:", error);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Recently';
    if (date.toDate) {
      return date.toDate().toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
    return new Date(date).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const styles = {
    alertsDashboard: {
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
    welcomeSection: {
      background: 'linear-gradient(135deg, #e0005a 0%, #ff2b7d 100%)',
      color: '#fff',
      padding: isMobile ? '25px 20px 40px' : '40px 5% 50px',
      textAlign: 'left',
      borderRadius: '20px',
      marginBottom: '25px',
      boxShadow: '0 8px 25px rgba(224, 0, 90, 0.2)'
    },
    welcomeH2: {
      fontSize: isMobile ? '1.8em' : '2.5em',
      fontWeight: 700,
      marginBottom: '15px',
      color: '#ffffff'
    },
    welcomeP: {
      fontSize: isMobile ? '1em' : '1.2em',
      opacity: 0.95,
      marginBottom: '20px',
      color: '#ffffff',
      lineHeight: '1.5'
    },
    
    alertsList: {
      marginTop: '0px',
      position: 'relative',
      zIndex: 2
    },
    alertCard: {
      background: '#fff',
      borderRadius: '20px',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
      padding: isMobile ? '20px' : '25px',
      marginBottom: '25px',
      borderLeft: '5px solid #e0005a',
      border: '1px solid #f0f0f0',
      transition: 'all 0.3s ease'
    },
    alertHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: isMobile ? 'flex-start' : 'center',
      marginBottom: '15px',
      flexDirection: isMobile ? 'column' : 'row',
      gap: isMobile ? '10px' : '0'
    },
    alertH3: {
      fontSize: isMobile ? '1.3em' : '1.5em',
      fontWeight: 700,
      color: '#333',
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    alertType: {
      fontSize: isMobile ? '0.75em' : '0.85em',
      fontWeight: 600,
      padding: '6px 12px',
      borderRadius: '20px',
      background: '#ffe0ef',
      color: '#e0005a',
      border: '1px solid #e0005a'
    },
    alertLocation: {
      fontSize: isMobile ? '1em' : '1.1em',
      color: '#666',
      margin: '8px 0',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    alertCondition: {
      color: '#e0005a',
      fontSize: isMobile ? '1.2em' : '1.4em',
      fontWeight: 700,
      margin: '15px 0',
      background: '#fff8f8',
      padding: '12px 15px',
      borderRadius: '12px',
      borderLeft: '4px solid #e0005a'
    },
    alertMeta: {
      fontSize: isMobile ? '0.85em' : '0.95em',
      color: '#666',
      margin: '8px 0',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    alertStats: {
      display: 'flex',
      gap: '15px',
      marginTop: '15px',
      flexWrap: 'wrap'
    },
    statItem: {
      fontSize: isMobile ? '0.8em' : '0.9em',
      color: '#666',
      background: '#f8f9fa',
      padding: '6px 12px',
      borderRadius: '8px',
      border: '1px solid #e0e0e0'
    },
    loadingText: {
      textAlign: 'center',
      color: '#666',
      marginTop: '30px',
      fontSize: isMobile ? '1.1em' : '1.2em',
      padding: '40px'
    },
    noAlertsText: {
      textAlign: 'center',
      color: '#666',
      marginTop: '30px',
      fontSize: isMobile ? '1.1em' : '1.2em',
      padding: isMobile ? '40px 20px' : '60px 40px',
      background: '#fff',
      borderRadius: '20px',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
      border: '2px dashed #ddd'
    },
    refreshButton: {
      background: 'linear-gradient(135deg, #f52377ff 0%, #ff2b7d 100%)',
      color: 'white',
      border: 'none',
      padding: isMobile ? '12px 20px' : '15px 25px',
      borderRadius: '12px',
      cursor: 'pointer',
      fontSize: isMobile ? '1em' : '1.1em',
      fontWeight: 600,
      marginTop: '20px',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(224, 0, 90, 0.3)'
    },
    buttonGroup: {
      display: 'flex',
      gap: isMobile ? '10px' : '15px',
      flexWrap: 'wrap',
      marginTop: '20px'
    },
    sectionTitle: {
      fontSize: isMobile ? '1.4em' : '1.8em',
      fontWeight: 700,
      color: '#e0005a',
      marginBottom: isMobile ? '20px' : '30px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '10px'
    },
    badge: {
      fontSize: isMobile ? '0.8em' : '0.9em', 
      color: '#666', 
      background: '#ffe0ef', 
      padding: '8px 15px', 
      borderRadius: '20px',
      fontWeight: '600'
    }
  };

  if (loading) {
    return (
      <div style={styles.alertsDashboard}>
        {/* SIDEBAR - ONLY ON DESKTOP */}
        {!isMobile && (
          <aside style={styles.sidebar}>
            <h2 style={styles.sidebarTitle}>PORKCAST</h2>
            <button style={styles.sidebarButton} onClick={() => onNavigate("dashboard")}>
              Dashboard
            </button>
            <button style={styles.sidebarButton} onClick={() => onNavigate("predict")}>
              Predict
            </button>
            <button style={{...styles.sidebarButton, ...styles.navActive}}>
              Alerts
            </button>
            <button style={styles.sidebarButton} onClick={() => onNavigate("profile")}>
              Profile
            </button>
          </aside>
        )}

        <main style={styles.mainContent}>
          <div style={styles.welcomeSection}>
            <h2 style={styles.welcomeH2}> Active Price Targets</h2>
            <p style={styles.welcomeP}>Loading current price targets from admin...</p>
          </div>
          <p style={styles.loadingText}>Fetching active price targets...</p>
        </main>

        {/* MOBILE NAVIGATION - ONLY ON MOBILE */}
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
              style={{...styles.mobileNavButton, ...styles.mobileNavActive}}
            >
              <span style={styles.navIcon}></span>
              <span>Targets</span>
            </button>
            <button 
              style={styles.mobileNavButton}
              onClick={() => onNavigate('profile')}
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
    <div style={styles.alertsDashboard}>
      {/* SIDEBAR NAVIGATION - ONLY ON DESKTOP */}
      {!isMobile && (
        <aside style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>PORKCAST</h2>
          <button style={styles.sidebarButton} onClick={() => onNavigate("dashboard")}>
            Dashboard
          </button>
          <button style={styles.sidebarButton} onClick={() => onNavigate("predict")}>
            Predict
          </button>
          <button style={{...styles.sidebarButton, ...styles.navActive}}>
            Alerts
          </button>
          <button style={styles.sidebarButton} onClick={() => onNavigate("profile")}>
            Profile
          </button>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <main style={styles.mainContent}>
        {/* HEADER */}
        <section style={styles.welcomeSection}>
          <h2 style={styles.welcomeH2}>Active Price Targets</h2>
          <p style={styles.welcomeP}>
            View all active price targets set by admin. Monitor these targets when checking market prices.
          </p>
          <div style={styles.buttonGroup}>
            <button 
              style={styles.refreshButton}
              onClick={fetchVisibleAlerts}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(224, 0, 90, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(224, 0, 90, 0.3)';
              }}
            >
              Refresh Targets
            </button>
          </div>
        </section>

        {/* ALERTS LIST - FIXED POSITIONING */}
        <div style={styles.alertsList}>
          <h3 style={styles.sectionTitle}>
            Current Price Targets
            <span style={styles.badge}>
              {alerts.length} active targets
            </span>
          </h3>
          
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <div key={alert.id} style={styles.alertCard}>
                <div style={styles.alertHeader}>
                  <h3 style={styles.alertH3}>
                    {alert.hogType === 'Piglets' ? '' : 
                     alert.hogType === 'Grower' ? '' : 
                     alert.hogType === 'Finisher' ? '' : 
                     alert.hogType === 'Culled Sow' ? '' : ''} {alert.hogType}
                    <span style={styles.alertType}>
                      Alerts
                    </span>
                  </h3>
                </div>
                
                <p style={styles.alertLocation}>
                  {alert.location}
                </p>
                
                <p style={styles.alertCondition}>
                  {alert.condition.includes('above') ? '' : ''} {alert.condition}
                </p>
                
                <div style={styles.alertMeta}>
                  <strong>👤 Set by:</strong> {alert.adminName || 'System Admin'}
                </div>
                
                <div style={styles.alertMeta}>
                  <strong>Target Date:</strong> {formatDate(alert.date)}
                </div>

                <div style={styles.alertStats}>
                  <span style={styles.statItem}>Active</span>
                  <span style={styles.statItem}>Visible to All</span>
                  {alert.lastChecked && (
                    <span style={styles.statItem}>Last checked: {formatDate(alert.lastChecked)}</span>
                  )}
                </div>

                {alert.lastActualPrice && (
                  <div style={{
                    ...styles.alertMeta,
                    color: '#4CAF50',
                    fontWeight: '600',
                    background: '#f0fff0',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    marginTop: '10px'
                  }}>
                    Last Market Price: ₱{alert.lastActualPrice}/kg
                  </div>
                )}
              </div>
            ))
          ) : (
            <div style={styles.noAlertsText}>
              <div style={{fontSize: '4em', marginBottom: '20px'}}></div>
              <p style={{fontSize: '1.2em', fontWeight: '600', marginBottom: '10px'}}>
                No Active Price Targets
              </p>
              <p style={{fontSize: isMobile ? '0.9em' : '1em', color: '#666', marginBottom: '20px'}}>
                Admin will post price targets here for market monitoring.<br/>
                Check back later for new targets!
              </p>
              <button 
                style={styles.refreshButton}
                onClick={fetchVisibleAlerts}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(224, 0, 90, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(224, 0, 90, 0.3)';
                }}
              >
                Check for New Targets
              </button>
            </div>
          )}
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
            style={{...styles.mobileNavButton, ...styles.mobileNavActive}}
          >
            <span style={styles.navIcon}></span>
            <span>Alerts</span>
          </button>
          <button 
            style={styles.mobileNavButton}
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

export default UserAlerts;