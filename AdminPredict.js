import React, { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";

const AdminPredict = ({ user, onNavigate }) => {
  const [predictions, setPredictions] = useState([]);
  const [filteredPredictions, setFilteredPredictions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  // ✅ Check if user is admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      onNavigate('login'); // redirect non-admins to login
    }
  }, [user, onNavigate]);

  // ✅ Check screen size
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
    fetchPredictions();
  }, []);

  // ✅ Modified to load data from Firebase Firestore
  const fetchPredictions = async () => {
    try {
      const q = query(collection(db, "predictions"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => {
        const d = doc.data();
        return {
          id: doc.id,
          userName: d.userName,
          hogType: d.params?.hogType,
          location: d.params?.location,
          predicted_price: d.result?.predicted_price,
          confidence: d.result?.confidence,
          createdAt: d.createdAt?.toDate() || new Date(),
        };
      });
      setPredictions(data);
      setFilteredPredictions(data);
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Error loading predictions from Firebase.');
    }
  };

  // 🔍 Search & Date Filter
  useEffect(() => {
    let results = predictions;

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      results = results.filter(p =>
        p.userName?.toLowerCase().includes(term) ||
        p.hogType?.toLowerCase().includes(term) ||
        p.location?.toLowerCase().includes(term)
      );
    }

    if (dateFilter) {
      results = results.filter(p => {
        const predDate = p.createdAt.toISOString().split('T')[0];
        return predDate === dateFilter;
      });
    }

    setFilteredPredictions(results);
  }, [searchTerm, dateFilter, predictions]);

  // 📊 Generate Report Function
  const generateReport = () => {
    const reportData = filteredPredictions.length > 0 ? filteredPredictions : predictions;
    
    if (reportData.length === 0) {
      alert('No data available to generate report.');
      return;
    }

    // Create a printable table
    const printWindow = window.open('', '_blank');
    const currentDate = new Date().toLocaleDateString();
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>PorkCast Predictions Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #e0005a; padding-bottom: 10px; }
          .header h1 { color: #e0005a; margin: 0; }
          .header p { margin: 5px 0; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background-color: #e0005a; color: white; padding: 12px; text-align: left; }
          td { padding: 10px; border-bottom: 1px solid #ddd; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .summary { margin: 20px 0; padding: 15px; background-color: #ffe0ef; border-radius: 5px; }
          .footer { margin-top: 30px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>PorkCast Predictions Report</h1>
          <p>Generated on: ${currentDate}</p>
          <p>Total Records: ${reportData.length}</p>
        </div>
        
        <div class="summary">
          <strong>Report Summary:</strong><br>
          - Total Predictions: ${reportData.length}<br>
          ${searchTerm ? `- Filtered by search: "${searchTerm}"<br>` : ''}
          ${dateFilter ? `- Filtered by date: ${dateFilter}<br>` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th>User Name</th>
              <th>Hog Type</th>
              <th>Location</th>
              <th>Predicted Price</th>
              <th>Confidence</th>
              <th>Date & Time</th>
            </tr>
          </thead>
          <tbody>
            ${reportData.map(prediction => `
              <tr>
                <td>${prediction.userName || 'Unknown User'}</td>
                <td>${prediction.hogType || 'N/A'}</td>
                <td>${prediction.location || 'N/A'}</td>
                <td>₱${prediction.predicted_price || '0'}/kg</td>
                <td>${prediction.confidence ? (prediction.confidence * 100).toFixed(1) + '%' : 'N/A'}</td>
                <td>${prediction.createdAt.toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="footer">
          <p>PorkCast Admin Report | Confidential</p>
        </div>
      </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    // Wait for content to load then print
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  // ✅ RESPONSIVE INLINE STYLES
  const styles = {
    adminPredictPage: {
      display: 'flex',
      minHeight: '100vh',
      background: '#fff',
      fontFamily: "'Poppins', sans-serif",
      color: '#333',
      position: 'relative'
    },
    // SIDEBAR - ALWAYS VISIBLE ON DESKTOP, HIDDEN ON MOBILE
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
    welcomeSection: {
      background: '#e0005a',
      color: '#fff',
      padding: isMobile ? '20px 20px 60px' : '4% 5% 8%',
      textAlign: 'left',
      borderRadius: '15px',
      marginBottom: '20px'
    },
    welcomeH2: {
      fontSize: isMobile ? '1.5em' : '2em',
      marginBottom: '10px',
      fontWeight: 700,
      color: '#ffffff'
    },
    welcomeP: {
      fontSize: isMobile ? '0.95em' : '1.1em',
      opacity: 0.95,
      color: '#ffffff'
    },
    filterBar: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      gap: isMobile ? '12px' : '15px',
      background: '#fff',
      padding: isMobile ? '15px' : '20px',
      borderRadius: '10px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
      marginTop: isMobile ? '-40px' : '-50px',
      position: 'relative',
      zIndex: 2,
      marginBottom: '30px',
      alignItems: 'stretch'
    },
    searchContainer: {
      flex: isMobile ? 'none' : 2,
      display: 'flex',
      alignItems: 'center',
      position: 'relative'
    },
    searchInput: {
      width: '100%',
      padding: isMobile ? '10px 15px 10px 35px' : '12px 15px 12px 40px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: isMobile ? '0.9em' : '1em',
      backgroundColor: '#f9f9f9',
      outline: 'none',
      transition: 'all 0.2s ease',
      fontFamily: "'Poppins', sans-serif"
    },
    searchInputFocus: {
      borderColor: '#e0005a',
      boxShadow: '0 0 0 2px rgba(224, 0, 90, 0.15)'
    },
    searchIcon: {
      position: 'absolute',
      left: isMobile ? '12px' : '15px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#999',
      fontSize: isMobile ? '1em' : '1.1em'
    },
    dateContainer: {
      flex: isMobile ? 'none' : 1,
      display: 'flex',
      alignItems: 'center',
      position: 'relative'
    },
    // 🆕 UPDATED: Date Input with proper calendar styling
    dateInput: {
      width: '100%',
      padding: isMobile ? '10px 15px 10px 12px' : '12px 15px 12px 15px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: isMobile ? '0.9em' : '1em',
      backgroundColor: '#f9f9f9',
      outline: 'none',
      transition: 'all 0.2s ease',
      fontFamily: "'Poppins', sans-serif",
      cursor: 'pointer',
      appearance: 'none',
      WebkitAppearance: 'none',
      MozAppearance: 'none',
      position: 'relative',
      color: '#333'
    },
    dateInputFocus: {
      borderColor: '#e0005a',
      boxShadow: '0 0 0 2px rgba(224, 0, 90, 0.15)'
    },
    calendarIcon: {
      position: 'absolute',
      right: isMobile ? '12px' : '15px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#999',
      fontSize: isMobile ? '1em' : '1.1em',
      pointerEvents: 'none' // Allows clicking through the icon to the input
    },
    // 🆕 NEW: Generate Report Button Styles
    reportButtonContainer: {
      flex: isMobile ? 'none' : 1,
      display: 'flex',
      alignItems: 'center'
    },
    reportButton: {
      width: '100%',
      padding: isMobile ? '10px 15px' : '12px 15px',
      backgroundColor: '#e0005a',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: isMobile ? '0.9em' : '1em',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      fontFamily: "'Poppins', sans-serif"
    },
    reportButtonHover: {
      backgroundColor: '#c50050',
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(224, 0, 90, 0.3)'
    },
    reportIcon: {
      fontSize: isMobile ? '1em' : '1.1em'
    },
    predictionList: {
      display: 'flex',
      flexDirection: 'column',
      gap: isMobile ? '15px' : '20px'
    },
    // 🎯 UPDATED: Responsive Prediction Card
    predictionCard: {
      background: '#fff',
      borderRadius: '15px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
      padding: isMobile ? '18px' : '25px',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      borderLeft: '5px solid #e0005a',
      position: 'relative',
      overflow: 'hidden'
    },
    predictionCardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
      borderLeft: '5px solid #c50050'
    },
    predictionCardH3: {
      color: '#e0005a',
      fontSize: isMobile ? '1.1em' : '1.3em',
      fontWeight: 600,
      marginBottom: isMobile ? '12px' : '15px',
      marginTop: 0
    },
    predictionCardP: {
      margin: isMobile ? '6px 0' : '8px 0',
      color: '#333',
      fontSize: isMobile ? '0.85em' : '1em',
      lineHeight: '1.4'
    },
    predictionCardStrong: {
      color: '#555',
      fontWeight: 600
    },
    predictionCardCorner: {
      position: 'absolute',
      top: '0',
      right: '0',
      width: isMobile ? '25px' : '30px',
      height: isMobile ? '25px' : '30px',
      background: 'linear-gradient(135deg, transparent 50%, #ffe0ef 50%)',
      borderTopRightRadius: '15px'
    },
    noResults: {
      textAlign: 'center',
      color: '#777',
      fontSize: isMobile ? '1em' : '1.1em',
      marginTop: '40px',
      padding: '20px',
      background: '#f9f9f9',
      borderRadius: '10px',
      borderLeft: '5px solid #e0005a'
    },
    predictionGrid: {
      display: isMobile ? 'grid' : 'flex',
      gridTemplateColumns: isMobile ? '1fr' : 'none',
      gap: isMobile ? '12px' : '20px',
      flexDirection: 'column'
    },
    compactInfo: {
      display: isMobile ? 'grid' : 'block',
      gridTemplateColumns: isMobile ? '1fr 1fr' : 'none',
      gap: isMobile ? '8px' : '0'
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div style={styles.adminPredictPage}>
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
            style={{...styles.sidebarButton, ...styles.navActive}}
          >
            Predict
          </button>
          <button 
            style={styles.sidebarButton} 
            onClick={() => onNavigate('alerts')}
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
          <h2 style={styles.welcomeH2}>All User Predictions</h2>
          <p style={styles.welcomeP}>Monitor and review prediction activity</p>
        </div>

        {/* FILTER BAR - RESPONSIVE LAYOUT */}
        <div style={styles.filterBar}>
          {/* SEARCH INPUT */}
          <div style={styles.searchContainer}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="Search by user, type, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
              onFocus={(e) => {
                e.target.style.borderColor = styles.searchInputFocus.borderColor;
                e.target.style.boxShadow = styles.searchInputFocus.boxShadow;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = styles.searchInput.borderColor;
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* 🆕 UPDATED: DATE INPUT WITH PROPER CALENDAR */}
          <div style={styles.dateContainer}>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              style={styles.dateInput}
              onFocus={(e) => {
                e.target.style.borderColor = styles.dateInputFocus.borderColor;
                e.target.style.boxShadow = styles.dateInputFocus.boxShadow;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = styles.dateInput.borderColor;
                e.target.style.boxShadow = 'none';
              }}
              max={new Date().toISOString().split('T')[0]}
              title="Select date to filter predictions"
            />
            <span style={styles.calendarIcon}>📅</span>
          </div>

          {/* GENERATE REPORT BUTTON */}
          <div style={styles.reportButtonContainer}>
            <button
              onClick={generateReport}
              style={styles.reportButton}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = styles.reportButtonHover.backgroundColor;
                e.target.style.transform = styles.reportButtonHover.transform;
                e.target.style.boxShadow = styles.reportButtonHover.boxShadow;
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = styles.reportButton.backgroundColor;
                e.target.style.transform = 'none';
                e.target.style.boxShadow = 'none';
              }}
            >
              <span style={styles.reportIcon}></span>
              Generate Report
            </button>
          </div>
        </div>

        {/* PREDICTION LIST */}
        <div style={styles.predictionList}>
          {filteredPredictions.length > 0 ? (
            <div style={styles.predictionGrid}>
              {filteredPredictions.map((p, idx) => (
                <div 
                  key={idx} 
                  style={styles.predictionCard}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = styles.predictionCardHover.transform;
                    e.currentTarget.style.boxShadow = styles.predictionCardHover.boxShadow;
                    e.currentTarget.style.borderLeft = styles.predictionCardHover.borderLeft;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = styles.predictionCard.boxShadow;
                    e.currentTarget.style.borderLeft = styles.predictionCard.borderLeft;
                  }}
                >
                  {/* 🎯 Pink corner accent */}
                  <div style={styles.predictionCardCorner}></div>
                  
                  <h3 style={styles.predictionCardH3}>{p.userName || 'Unknown User'}</h3>
                  
                  <div style={styles.compactInfo}>
                    <p style={styles.predictionCardP}>
                      <span style={styles.predictionCardStrong}>Type:</span> {p.hogType}
                    </p>
                    <p style={styles.predictionCardP}>
                      <span style={styles.predictionCardStrong}>Location:</span> {p.location}
                    </p>
                    <p style={styles.predictionCardP}>
                      <span style={styles.predictionCardStrong}>Price:</span> ₱{p.predicted_price}/kg
                    </p>
                    <p style={styles.predictionCardP}>
                      <span style={styles.predictionCardStrong}>Confidence:</span> {(p.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                  
                  <p style={styles.predictionCardP}>
                    <span style={styles.predictionCardStrong}>Date:</span> {p.createdAt.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={styles.noResults}>
              {searchTerm || dateFilter ? 'No predictions match your search criteria.' : 'No predictions found in the system.'}
            </p>
          )}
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
            style={{...styles.mobileNavButton, ...styles.mobileNavActive}}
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

export default AdminPredict;