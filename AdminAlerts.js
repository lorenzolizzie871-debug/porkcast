import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, getDocs, query, where, addDoc, updateDoc, deleteDoc, doc, increment } from "firebase/firestore";

const AdminAlerts = ({ user, onNavigate }) => {
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const [formData, setFormData] = useState({
    location: "",
    hogType: "",
    condition: "",
    targetPrice: "",
    date: "",
  });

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
    const loadAlerts = async () => {
      if (!user?.email) return;
      setLoading(true);

      try {
        const q = query(collection(db, "alerts"), where("adminEmail", "==", user.email));
        const snap = await getDocs(q);
        const userAlerts = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        userAlerts.sort((a, b) => new Date(b.createdAt?.toDate?.() || b.createdAt) - new Date(a.createdAt?.toDate?.() || a.createdAt));
        setAlerts(userAlerts);
      } catch (error) {
        console.error("Error loading alerts:", error);
      } finally {
        setLoading(false);
      }
    };

    loadAlerts();
  }, [user]);

  const openForm = () => {
    setEditMode(false);
    setShowForm(true);
    setFormData({
      location: "",
      hogType: "",
      condition: "",
      targetPrice: "",
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (alert) => {
    setEditMode(true);
    setEditId(alert.id);
    setFormData({
      location: alert.location,
      hogType: alert.hogType,
      condition: alert.condition,
      targetPrice: alert.targetPrice,
      date: alert.date,
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      adminEmail: user.email,
      adminName: user.displayName || user.email,
      hogType: formData.hogType,
      location: formData.location,
      condition: formData.condition,
      targetPrice: formData.targetPrice,
      date: formData.date,
      active: true,
      visibleToUsers: true,
      createdAt: new Date(),
      type: "price_target",
      triggered: false,
      triggeredCount: 0,
      lastTriggered: null,
      targetAudience: "all_users"
    };

    try {
      if (editMode) {
        await updateDoc(doc(db, "alerts", editId), payload);
        setAlerts((prev) =>
          prev.map((a) => (a.id === editId ? { ...a, ...payload } : a))
        );
        alert(" Price target updated successfully!");
      } else {
        const docRef = await addDoc(collection(db, "alerts"), payload);
        const newAlert = {
          id: docRef.id,
          ...payload
        };
        setAlerts((prev) => [newAlert, ...prev]); // Add to beginning
        alert(" New price target has been set and is now VISIBLE to users!");
      }

      setShowForm(false);
      setEditMode(false);
    } catch (err) {
      console.error("Submit error:", err);
      alert(" Something went wrong while saving price target!");
    }
  };

  const deleteAlert = async (id) => {
    if (window.confirm("Are you sure you want to delete this price target?")) {
      try {
        await deleteDoc(doc(db, "alerts", id));
        setAlerts((prev) => prev.filter((a) => a.id !== id));
        alert("🗑️ Price target deleted!");
      } catch (err) {
        console.error(" Delete error:", err);
      }
    }
  };

  const toggleActive = async (id, current) => {
    const newStatus = !current;
    const action = newStatus ? "ACTIVATE and show to users" : "DEACTIVATE and hide from users";
    
    if (window.confirm(`Are you sure you want to ${action} this price target?`)) {
      try {
        await updateDoc(doc(db, "alerts", id), {
          active: newStatus,
          visibleToUsers: newStatus,
          lastStatusChange: new Date()
        });
        
        setAlerts((prev) =>
          prev.map((a) =>
            a.id === id ? { 
              ...a, 
              active: newStatus,
              visibleToUsers: newStatus 
            } : a
          )
        );
        
        alert(`Price target ${newStatus ? 'ACTIVATED and VISIBLE' : 'DEACTIVATED and HIDDEN'} from users`);
      } catch (err) {
        console.error("Toggle error:", err);
        alert("Failed to update price target status");
      }
    }
  };

  const triggerAlert = async (alert) => {
    const currentPrice = prompt(
      `Enter current market price for ${alert.hogType} in ${alert.location} (₱/kg):`,
      alert.targetPrice
    );

    if (!currentPrice) return;

    const priceNum = parseFloat(currentPrice);
    const targetNum = parseFloat(alert.targetPrice);

    let conditionMet = false;
    if (alert.condition === "Price rises above" && priceNum > targetNum) {
      conditionMet = true;
    } else if (alert.condition === "Price drops below" && priceNum < targetNum) {
      conditionMet = true;
    }

    try {
      const updateData = {
        lastChecked: new Date(),
        lastActualPrice: currentPrice,
        triggeredCount: increment(1)
      };

      if (conditionMet) {
        updateData.lastTriggered = new Date();
        updateData.triggered = true;
        
        await updateDoc(doc(db, "alerts", alert.id), updateData);
        setAlerts((prev) =>
          prev.map((a) =>
            a.id === alert.id ? { 
              ...a, 
              ...updateData,
              triggeredCount: (a.triggeredCount || 0) + 1
            } : a
          )
        );
        
        alert(`TARGET HIT! ${alert.hogType} price in ${alert.location} is now ₱${currentPrice}/kg (Target: ${alert.condition} ₱${alert.targetPrice}/kg)`);
      } else {
        await updateDoc(doc(db, "alerts", alert.id), updateData);
        setAlerts((prev) =>
          prev.map((a) =>
            a.id === alert.id ? { 
              ...a, 
              ...updateData,
              triggeredCount: (a.triggeredCount || 0) + 1
            } : a
          )
        );
        
        alert(`Price checked: ₱${currentPrice}/kg - Condition not met (${alert.condition} ₱${alert.targetPrice}/kg)`);
      }
    } catch (error) {
      console.error("Trigger error:", error);
      alert("Error updating price target status");
    }
  };

  const hogTypes = [
    { value: "Piglets", label: "Piglets (Birok)" },
    { value: "Grower", label: "Grower" },
    { value: "Finisher", label: " Finisher" },
    { value: "Culled Sow", label: " Culled Sow" },
    { value: "Culled Boar", label: " Culled Boar" }
  ];

  const locations = [
    "Calapan City", "Puerto Galera", "Baco", "San Teodoro", "Socorro", 
    "Pinamalayan", "Gloria", "Bansud", "Roxas", "Mansalay", "Bulalacao",
    "Naujan", "Victoria", "Pola", "Bongabong"
  ];

  const formatDate = (date) => {
    if (!date) return 'Not set';
    if (date.toDate) {
      return date.toDate().toLocaleDateString('en-PH');
    }
    return new Date(date).toLocaleDateString('en-PH');
  };

  const getVisibilityStatus = (alert) => {
    if (alert.active && alert.visibleToUsers) {
      return { text: "VISIBLE TO USERS", color: "#4CAF50", bgColor: "#e8f5e8" };
    } else if (!alert.active && !alert.visibleToUsers) {
      return { text: "HIDDEN FROM USERS", color: "#ff9800", bgColor: "#fff3e0" };
    } else {
      return { text: "STATUS UNKNOWN", color: "#666", bgColor: "#f5f5f5" };
    }
  };

  const styles = {
    adminAlertsPage: {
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
      padding: isMobile ? '25px 20px 60px' : '40px 5% 70px',
      textAlign: 'left',
      borderRadius: '20px',
      marginBottom: '25px',
      boxShadow: '0 8px 25px rgba(224, 0, 90, 0.2)'
    },
    welcomeH2: {
      fontSize: isMobile ? '1.8em' : '2.5em',
      marginBottom: '15px',
      fontWeight: 700,
      color: '#ffffff'
    },
    welcomeP: {
      fontSize: isMobile ? '1em' : '1.2em',
      opacity: 0.95,
      color: '#ffffff',
      marginBottom: '25px',
      lineHeight: '1.5'
    },
    buttonGroup: {
      display: 'flex',
      gap: isMobile ? '10px' : '15px',
      flexWrap: 'wrap'
    },
    alertBtn: {
      background: '#fff',
      color: '#e0005a',
      border: 'none',
      borderRadius: '12px',
      padding: isMobile ? '14px 20px' : '16px 30px',
      fontWeight: 700,
      cursor: 'pointer',
      fontSize: isMobile ? '1em' : '1.2em',
      transition: 'all 0.3s ease',
      flex: isMobile ? 1 : 'none',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
    },
    alertBtnHover: {
      background: '#f8f8f8',
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)'
    },
    alertsContainer: {
      background: '#fff',
      borderRadius: '20px',
      padding: isMobile ? '20px' : '30px',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
      marginBottom: isMobile ? '70px' : '25px',
      border: '1px solid #f0f0f0'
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
    alertCard: {
      background: '#fff',
      borderRadius: '15px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
      padding: isMobile ? '20px' : '25px',
      marginBottom: isMobile ? '20px' : '25px',
      border: '2px solid transparent',
      transition: 'all 0.3s ease',
      position: 'relative'
    },
    activeAlert: {
      borderLeft: '5px solid #e0005a',
      background: 'linear-gradient(135deg, #fff8f8 0%, #fff0f0 100%)'
    },
    inactiveAlert: {
      border: '2px solid #ddd',
      background: '#f9f9f9',
      opacity: 0.8
    },
    triggeredAlert: {
      borderLeft: '5px solid #4CAF50',
      background: 'linear-gradient(135deg, #f0fff0 0%, #e8f5e8 100%)'
    },
    alertHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: isMobile ? 'flex-start' : 'center',
      marginBottom: isMobile ? '15px' : '20px',
      flexDirection: isMobile ? 'column' : 'row',
      gap: isMobile ? '10px' : '0'
    },
    alertHeaderH3: {
      fontSize: isMobile ? '1.2em' : '1.4em',
      fontWeight: 700,
      color: '#333',
      margin: 0
    },
    switchContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    switch: {
      position: 'relative',
      display: 'inline-block',
      width: isMobile ? '50px' : '60px',
      height: isMobile ? '25px' : '30px'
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
      borderRadius: '34px',
      transition: '0.4s'
    },
    sliderBefore: {
      position: 'absolute',
      content: '""',
      height: isMobile ? '18px' : '22px',
      width: isMobile ? '18px' : '22px',
      left: '4px',
      bottom: '4px',
      backgroundColor: 'white',
      borderRadius: '50%',
      transition: '0.4s'
    },
    switchInputChecked: {
      backgroundColor: '#e0005a'
    },
    sliderBeforeChecked: {
      transform: 'translateX(30px)'
    },
    alertLocation: {
      fontSize: isMobile ? '1em' : '1.1em',
      color: '#666',
      margin: '8px 0',
      fontWeight: '500'
    },
    alertCondition: {
      color: '#e0005a',
      fontSize: isMobile ? '1.1em' : '1.3em',
      fontWeight: 700,
      margin: isMobile ? '10px 0' : '15px 0'
    },
    alertDate: {
      fontSize: isMobile ? '0.9em' : '1em',
      color: '#777',
      margin: '5px 0'
    },
    alertStats: {
      fontSize: isMobile ? '0.8em' : '0.9em',
      color: '#666',
      margin: '5px 0',
      display: 'flex',
      gap: '15px',
      flexWrap: 'wrap'
    },
    alertActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: isMobile ? '8px' : '12px',
      marginTop: isMobile ? '15px' : '20px',
      flexWrap: 'wrap'
    },
    triggerBtn: {
      background: '#4CAF50',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: isMobile ? '6px 12px' : '8px 16px',
      fontSize: isMobile ? '0.8em' : '0.9em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    triggerBtnHover: {
      background: '#45a049',
      transform: 'translateY(-2px)'
    },
    editBtn: {
      background: '#e0005a',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: isMobile ? '6px 12px' : '8px 16px',
      fontSize: isMobile ? '0.8em' : '0.9em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    editBtnHover: {
      background: '#c50050',
      transform: 'translateY(-2px)'
    },
    deleteBtn: {
      background: 'none',
      border: '2px solid #e0005a',
      color: '#e0005a',
      borderRadius: '8px',
      padding: isMobile ? '6px 12px' : '8px 16px',
      fontSize: isMobile ? '0.8em' : '0.9em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    deleteBtnHover: {
      background: '#e0005a',
      color: 'white',
      transform: 'translateY(-2px)'
    },
    loadingText: {
      textAlign: 'center',
      color: '#666',
      fontSize: isMobile ? '1.1em' : '1.2em',
      marginTop: '30px',
      padding: '20px'
    },
    noAlertsText: {
      textAlign: 'center',
      color: '#777',
      fontSize: isMobile ? '1.1em' : '1.2em',
      marginTop: '30px',
      padding: '40px 20px',
      background: '#f9f9f9',
      borderRadius: '15px',
      border: '2px dashed #ddd'
    },
    popupOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2000,
      padding: isMobile ? '15px' : '0'
    },
    popupCard: {
      background: '#fff',
      width: isMobile ? '100%' : '90%',
      maxWidth: isMobile ? '100%' : '450px',
      borderRadius: isMobile ? '0' : '20px',
      padding: isMobile ? '25px' : '30px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
      maxHeight: isMobile ? '100vh' : '80vh',
      overflowY: 'auto'
    },
    popupCardH3: {
      textAlign: 'center',
      color: '#e0005a',
      marginBottom: '25px',
      fontSize: isMobile ? '1.4em' : '1.6em',
      fontWeight: 700
    },
    formGroup: {
      marginBottom: isMobile ? '18px' : '20px',
      display: 'flex',
      flexDirection: 'column'
    },
    formGroupLabel: {
      fontWeight: 600,
      marginBottom: '8px',
      color: '#444',
      fontSize: isMobile ? '1em' : '1.1em'
    },
    formGroupSelect: {
      padding: isMobile ? '12px' : '15px',
      borderRadius: '12px',
      border: '2px solid #e0e0e0',
      fontSize: isMobile ? '1em' : '1.1em',
      backgroundColor: '#fff',
      outline: 'none',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    },
    formGroupInput: {
      padding: isMobile ? '12px' : '15px',
      borderRadius: '12px',
      border: '2px solid #e0e0e0',
      fontSize: isMobile ? '1em' : '1.1em',
      backgroundColor: '#fff',
      outline: 'none',
      transition: 'all 0.3s ease'
    },
    popupButtons: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '25px',
      gap: isMobile ? '12px' : '15px'
    },
    saveBtn: {
      background: 'linear-gradient(135deg, #e0005a 0%, #ff2b7d 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      padding: isMobile ? '12px 18px' : '15px 25px',
      fontSize: isMobile ? '1em' : '1.1em',
      fontWeight: 700,
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      flex: 1,
      boxShadow: '0 6px 20px rgba(224, 0, 90, 0.3)'
    },
    saveBtnHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 25px rgba(224, 0, 90, 0.4)'
    },
    cancelBtn: {
      background: '#aaa',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      padding: isMobile ? '12px 18px' : '15px 25px',
      fontSize: isMobile ? '1em' : '1.1em',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      flex: 1
    },
    cancelBtnHover: {
      background: '#888',
      transform: 'translateY(-2px)'
    },
    statusBadge: {
      position: 'absolute',
      top: '15px',
      right: '15px',
      color: 'white',
      padding: '4px 8px',
      borderRadius: '12px',
      fontSize: '0.7em',
      fontWeight: '600'
    },
    triggeredBadge: {
      background: '#4CAF50'
    },
    visibilityBadge: {
      position: 'absolute',
      top: '15px',
      left: '15px',
      padding: '4px 8px',
      borderRadius: '12px',
      fontSize: '0.7em',
      fontWeight: '600',
      border: '1px solid'
    }
  };

  return (
    <div style={styles.adminAlertsPage}>
      {/* SIDEBAR NAVIGATION - ONLY ON DESKTOP */}
      {!isMobile && (
        <aside style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>PORKCAST</h2>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate('admin')}
          >
            Dashboard
          </button>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate('predict')}
          >
            Predict
          </button>
          <button 
            style={{...styles.sidebarButton, ...styles.navActive}}
          >
            Alerts
          </button>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate('profile')}
          >
            Profile
          </button>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <main style={styles.mainContent}>
        {/* HEADER */}
        <div style={styles.welcomeSection}>
          <h2 style={styles.welcomeH2}>Admin Price Target Manager</h2>
          <p style={styles.welcomeP}>
            Create and manage price targets for all users. <br/>
            Toggle visibility to show/hide targets from users in real-time.
          </p>
          <div style={styles.buttonGroup}>
            <button 
              style={styles.alertBtn}
              onClick={openForm}
              onMouseEnter={(e) => {
                e.target.style.background = styles.alertBtnHover.background;
                e.target.style.transform = styles.alertBtnHover.transform;
                e.target.style.boxShadow = styles.alertBtnHover.boxShadow;
              }}
              onMouseLeave={(e) => {
                e.target.style.background = styles.alertBtn.background;
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = styles.alertBtn.boxShadow;
              }}
            >
              Create New Price Target
            </button>
          </div>
        </div>

        {/* ALERTS CONTAINER */}
        <div style={styles.alertsContainer}>
          <h3 style={styles.sectionTitle}>
            Admin Price Targets
            <span style={{fontSize: isMobile ? '0.8em' : '0.9em', color: '#666', background: '#ffe0ef', padding: '8px 15px', borderRadius: '20px'}}>
              {alerts.filter(a => a.active && a.visibleToUsers).length} visible • {alerts.filter(a => a.triggered).length} hit • {alerts.length} total
            </span>
          </h3>
          
          {loading ? (
            <p style={styles.loadingText}> Loading price targets...</p>
          ) : alerts.length === 0 ? (
            <div style={styles.noAlertsText}>
              <div style={{fontSize: '3em', marginBottom: '15px'}}></div>
              <p>No price targets created yet.</p>
              <p style={{fontSize: '0.9em', marginTop: '10px', opacity: 0.8}}>
                Create your first price target to help users track market prices!
              </p>
            </div>
          ) : (
            alerts.map((alert) => {
              const visibility = getVisibilityStatus(alert);
              
              return (
                <div
                  key={alert.id}
                  style={{
                    ...styles.alertCard,
                    ...(alert.triggered ? styles.triggeredAlert :
                        alert.active ? styles.activeAlert : styles.inactiveAlert)
                  }}
                >
                  {/* TARGET HIT BADGE - TOP RIGHT */}
                  {alert.triggered && (
                    <div style={{...styles.statusBadge, ...styles.triggeredBadge}}>
                      TARGET HIT
                    </div>
                  )}
                  
                  {/* VISIBILITY BADGE - MOVED TO BOTTOM OF HEADER */}
                  <div style={styles.alertHeader}>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '8px', flex: 1}}>
                      <h3 style={styles.alertHeaderH3}>
                        {alert.hogType === 'Piglets' ? '' :
                        alert.hogType === 'Grower' ? '' :
                        alert.hogType === 'Finisher' ? '' :
                        alert.hogType === 'Culled Sow' ? '' : ''} {alert.hogType}
                      </h3>
                      {/* ✅ FIXED: VISIBILITY BADGE BELOW TITLE */}
                      <div style={{
                        alignSelf: 'flex-start',
                        background: visibility.bgColor,
                        color: visibility.color,
                        border: `1px solid ${visibility.color}`,
                        padding: '3px 8px',
                        borderRadius: '10px',
                        fontSize: '0.7em',
                        fontWeight: '600',
                        maxWidth: 'fit-content'
                      }}>
                        {visibility.text}
                      </div>
                    </div>
                    
                    <div style={styles.switchContainer}>
                      <span style={{
                        fontSize: '0.8em', 
                        color: alert.active ? '#4CAF50' : '#ff9800', 
                        fontWeight: '600'
                      }}>
                        {alert.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                      <label style={styles.switch}>
                        <input
                          type="checkbox"
                          checked={alert.active || false}
                          onChange={() => toggleActive(alert.id, alert.active)}
                          style={styles.switchInput}
                        />
                        <span style={{
                          ...styles.slider,
                          ...(alert.active ? styles.switchInputChecked : {})
                        }}>
                          <span style={{
                            ...styles.sliderBefore,
                            ...(alert.active ? styles.sliderBeforeChecked : {})
                          }}></span>
                        </span>
                      </label>
                    </div>
                  </div>

                  <p style={styles.alertLocation}> {alert.location}</p>
                  <p style={styles.alertCondition}>
                    {alert.condition === 'Price rises above' ? '' : ''} {alert.condition} ₱{alert.targetPrice}/kg
                  </p>
                  <p style={styles.alertDate}>Target Date: {formatDate(alert.date)}</p>
                  
                  <div style={styles.alertStats}>
                    <span>Checked: {alert.triggeredCount || 0} times</span>
                    {alert.lastActualPrice && (
                      <span>Last Price: ₱{alert.lastActualPrice}/kg</span>
                    )}
                    {alert.lastTriggered && (
                      <span>Hit on: {formatDate(alert.lastTriggered)}</span>
                    )}
                  </div>

                  <div style={styles.alertActions}>
                    <button 
                      style={styles.triggerBtn}
                      onClick={() => triggerAlert(alert)}
                      onMouseEnter={(e) => {
                        e.target.style.background = styles.triggerBtnHover.background;
                        e.target.style.transform = styles.triggerBtnHover.transform;
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = styles.triggerBtn.background;
                        e.target.style.transform = 'translateY(0)';
                      }}
                    >
                      Check Price
                    </button>
                    <button 
                      style={styles.editBtn}
                      onClick={() => handleEdit(alert)}
                      onMouseEnter={(e) => {
                        e.target.style.background = styles.editBtnHover.background;
                        e.target.style.transform = styles.editBtnHover.transform;
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = styles.editBtn.background;
                        e.target.style.transform = 'translateY(0)';
                      }}
                    >
                      Edit
                    </button>
                    <button
                      style={styles.deleteBtn}
                      onClick={() => deleteAlert(alert.id)}
                      onMouseEnter={(e) => {
                        e.target.style.background = styles.deleteBtnHover.background;
                        e.target.style.color = styles.deleteBtnHover.color;
                        e.target.style.transform = styles.deleteBtnHover.transform;
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = styles.deleteBtn.background;
                        e.target.style.color = styles.deleteBtn.color;
                        e.target.style.transform = 'translateY(0)';
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* MANUAL ALERT FORM */}
        {showForm && (
          <div style={styles.popupOverlay}>
            <div style={styles.popupCard}>
              <h3 style={styles.popupCardH3}>
                {editMode ? "Edit Price Target" : "Create New Price Target"}
              </h3>
              <form onSubmit={handleSubmit}>
                <div style={styles.formGroup}>
                  <label style={styles.formGroupLabel}>Location</label>
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    style={styles.formGroupSelect}
                  >
                    <option value="">Select Location in Oriental Mindoro</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formGroupLabel}>Hog Type</label>
                  <select
                    name="hogType"
                    value={formData.hogType}
                    onChange={handleChange}
                    required
                    style={styles.formGroupSelect}
                  >
                    <option value="">Select Hog Type</option>
                    {hogTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formGroupLabel}>Target Condition</label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    required
                    style={styles.formGroupSelect}
                  >
                    <option value="">Select when to notify</option>
                    <option value="Price rises above">Notify when price rises above</option>
                    <option value="Price drops below">Notify when price drops below</option>
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formGroupLabel}>Target Price (₱/kg)</label>
                  <input
                    type="number"
                    name="targetPrice"
                    value={formData.targetPrice}
                    onChange={handleChange}
                    min="1"
                    step="0.5"
                    placeholder="e.g. 180.5"
                    required
                    style={styles.formGroupInput}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formGroupLabel}>Target Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    style={styles.formGroupInput}
                  />
                </div>

                <div style={styles.popupButtons}>
                  <button 
                    type="submit" 
                    style={styles.saveBtn}
                    onMouseEnter={(e) => {
                      e.target.style.transform = styles.saveBtnHover.transform;
                      e.target.style.boxShadow = styles.saveBtnHover.boxShadow;
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = styles.saveBtn.boxShadow;
                    }}
                  >
                    {editMode ? "Update Target" : "Create Target"}
                  </button>
                  <button
                    type="button"
                    style={styles.cancelBtn}
                    onClick={() => setShowForm(false)}
                    onMouseEnter={(e) => {
                      e.target.style.background = styles.cancelBtnHover.background;
                      e.target.style.transform = styles.cancelBtnHover.transform;
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = styles.cancelBtn.background;
                      e.target.style.transform = 'translateY(0)';
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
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
};

export default AdminAlerts;