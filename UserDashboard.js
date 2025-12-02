import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const UserDashboard = ({ user, onNavigate }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [currentPrediction, setCurrentPrediction] = useState(null);
  const [selectedHogType, setSelectedHogType] = useState('Grower');
  const [error, setError] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [dataSource, setDataSource] = useState('market');

  const hogTypes = [
    { value: "Piglets", label: "Piglets (Birok)", defaultPrice: 95 },
    { value: "Grower", label: " Grower/Finisher", defaultPrice: 180 },
    { value: "Finisher", label: "Finisher", defaultPrice: 185 },
    { value: "Culled Sow", label: "Culled Sow", defaultPrice: 120 },
    { value: "Culled Boar", label: " Culled Boar", defaultPrice: 125 },
  ];

  const parseFirebaseDate = (dateValue) => {
    if (!dateValue) return new Date();
    
    if (dateValue && typeof dateValue === 'object' && dateValue.toDate) {
      return dateValue.toDate();
    }
    
    if (typeof dateValue === 'string') {
      return new Date(dateValue);
    }
    
    if (dateValue instanceof Date) {
      return dateValue;
    }
    
    return new Date();
  };

  const formatDate = (dateValue) => {
    const date = parseFirebaseDate(dateValue);
    return date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatChartDate = (dateValue) => {
    const date = parseFirebaseDate(dateValue);
    return date.toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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
    const fetchUserData = async () => {
      if (!user?.email) {
        setError('No user information available');
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching user data for:', user.email);
        const response = await fetch(`http://localhost:5000/api/user/email/${encodeURIComponent(user.email)}`);
        
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            console.log('User data loaded:', data.user);
            setUserData(data.user);
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, [user]);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        console.log(' FETCHING ALL PREDICTIONS...');
        
        const response = await fetch(`http://localhost:5000/api/debug/predictions`);
        
        if (response.ok) {
          const result = await response.json();
          console.log(' ALL PREDICTIONS LOADED:', result.predictions?.length || 0);

          if (result.success && result.predictions && result.predictions.length > 0) {
            const allPredictions = result.predictions;

            const predictionsByType = allPredictions.reduce((acc, pred) => {
              const hogType = pred.params?.hogType || 'Unknown';
              acc[hogType] = (acc[hogType] || 0) + 1;
              return acc;
            }, {});

            const predictionsByUser = allPredictions.reduce((acc, pred) => {
              const userEmail = pred.userEmail || 'Unknown';
              acc[userEmail] = (acc[userEmail] || 0) + 1;
              return acc;
            }, {});

            console.log('PREDICTIONS BY HOG TYPE:', predictionsByType);
            console.log(' PREDICTIONS BY USER:', Object.keys(predictionsByUser).length, 'users');
            console.log(' TOTAL MARKET PREDICTIONS:', allPredictions.length);

            // Sort predictions by date (newest first)
            const sortedPredictions = allPredictions.sort((a, b) => {
              const dateA = parseFirebaseDate(a.createdAt);
              const dateB = parseFirebaseDate(b.createdAt);
              return dateB - dateA;
            });
            
            setPredictions(sortedPredictions);
            
            // Find the latest prediction for the selected hog type (from any user)
            const latestPredictionForType = sortedPredictions.find(pred => 
              pred.params?.hogType === selectedHogType
            );
            
            if (latestPredictionForType) {
              setCurrentPrediction({
                price: parseFloat(latestPredictionForType.result?.predicted_price).toFixed(2),
                confidence: latestPredictionForType.result?.confidence,
                type: latestPredictionForType.params?.hogType,
                location: latestPredictionForType.params?.location,
                date: parseFirebaseDate(latestPredictionForType.createdAt),
                ml_used: latestPredictionForType.ml_used,
                factors: latestPredictionForType.factors || [],
                userEmail: latestPredictionForType.userEmail,
                isUserPrediction: latestPredictionForType.userEmail === user?.email
              });
            }
            
            console.log(' Loaded ALL market predictions:', sortedPredictions.length);
          } else {
            console.log(' No predictions found in database');
            setPredictions([]);
            setCurrentPrediction(null);
          }
        } else {
          console.log(' API error - no predictions loaded');
          setPredictions([]);
          setCurrentPrediction(null);
        }
      } catch (error) {
        console.error('Error fetching predictions:', error);
        setPredictions([]);
        setCurrentPrediction(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, [user, selectedHogType]);

  useEffect(() => {
    if (predictions.length > 0) {
      const predictionForType = predictions.find(pred => 
        pred.params?.hogType === selectedHogType
      );
      
      if (predictionForType) {
        setCurrentPrediction({
          price: parseFloat(predictionForType.result?.predicted_price).toFixed(2),
          confidence: predictionForType.result?.confidence,
          type: predictionForType.params?.hogType,
          location: predictionForType.params?.location,
          date: parseFirebaseDate(predictionForType.createdAt),
          ml_used: predictionForType.ml_used,
          factors: predictionForType.factors || [],
          userEmail: predictionForType.userEmail,
          isUserPrediction: predictionForType.userEmail === user?.email
        });
      } else {
        setCurrentPrediction(null);
      }
    }
  }, [selectedHogType, predictions, user]);

  const getChartData = () => {
    if (predictions.length === 0) {
      return {
        labels: ['No market data yet'],
        datasets: [
          {
            label: `${selectedHogType} Market Price (₱/kg)`,
            data: [0],
            borderColor: '#e0005a',
            backgroundColor: 'rgba(224, 0, 90, 0.1)',
            borderWidth: 3,
            pointBackgroundColor: '#e0005a',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6,
            tension: 0.1
          }
        ]
      };
    }

    const filteredPredictions = predictions
      .filter(pred => pred.params?.hogType === selectedHogType)
      .sort((a, b) => {
        const dateA = parseFirebaseDate(a.createdAt);
        const dateB = parseFirebaseDate(b.createdAt);
        return dateA - dateB;
      })
      .slice(-8);

    if (filteredPredictions.length === 0) {
      return {
        labels: ['No market data for this type'],
        datasets: [
          {
            label: `${selectedHogType} Market Price (₱/kg)`,
            data: [0],
            borderColor: '#ccc',
            backgroundColor: 'rgba(200, 200, 200, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#ccc',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6,
            tension: 0.1
          }
        ]
      };
    }

    // Clean decimal values for chart
    const prices = filteredPredictions.map(p => 
      parseFloat(p.result?.predicted_price).toFixed(2)
    );
    
    const labels = filteredPredictions.map(p => 
      formatChartDate(p.createdAt)
    );

    return {
      labels: labels,
      datasets: [
        {
          label: `${selectedHogType} Market Price (₱/kg)`,
          data: prices,
          borderColor: '#e0005a',
          backgroundColor: 'rgba(224, 0, 90, 0.1)',
          borderWidth: 3,
          pointBackgroundColor: '#e0005a',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          tension: 0.1
        }
      ]
    };
  };

  const getInsight = () => {
    const marketPredictions = predictions.filter(p => 
      p.params?.hogType === selectedHogType
    );

    if (marketPredictions.length === 0) {
      return ` No market data yet for ${selectedHogType}.\n💡 Be the first to generate a prediction for this type!`;
    }

    const insights = [];
    const currentPrice = currentPrediction ? parseFloat(currentPrediction.price) : 0;

    insights.push(` ${selectedHogType} MARKET INTELLIGENCE`);
    insights.push(` Current Market Price: ₱${currentPrice.toFixed(2)}/kg`);
    
    if (currentPrediction?.confidence) {
      insights.push(` Market Confidence: ${(currentPrediction.confidence * 100).toFixed(1)}%`);
    }

    const uniqueUsers = new Set(marketPredictions.map(p => p.userEmail)).size;
    const uniqueLocations = new Set(marketPredictions.map(p => p.params?.location)).size;
    
    insights.push(`\nMARKET STATISTICS:`);
    insights.push(`   • Total Predictions: ${marketPredictions.length}`);
    insights.push(`   • Contributing Users: ${uniqueUsers}`);
    insights.push(`   • Locations Covered: ${uniqueLocations}`);

    if (marketPredictions.length >= 2) {
      const sorted = marketPredictions.sort((a, b) => {
        const dateA = parseFirebaseDate(a.createdAt);
        const dateB = parseFirebaseDate(b.createdAt);
        return dateA - dateB;
      });
      
      const oldestPrice = parseFloat(sorted[0].result?.predicted_price);
      const change = currentPrice - oldestPrice;
      const changePercent = ((Math.abs(change) / oldestPrice) * 100).toFixed(1);
      
      if (change > 0) {
        insights.push(`Market Trend: UP ${changePercent}% from earliest prediction`);
      } else if (change < 0) {
        insights.push(` Market Trend: DOWN ${changePercent}% from earliest prediction`);
      } else {
        insights.push(`Market Trend: STABLE since earliest prediction`);
      }
    }

    const userPredictionsCount = marketPredictions.filter(p => 
      p.userEmail === user?.email
    ).length;

    if (userPredictionsCount > 0) {
      insights.push(`\n YOUR CONTRIBUTION:`);
      insights.push(`   • Your Predictions: ${userPredictionsCount}`);
      insights.push(`   • Impact: ${((userPredictionsCount / marketPredictions.length) * 100).toFixed(1)}% of market data`);
    } else {
      insights.push(`\n OPPORTUNITY: Generate your first ${selectedHogType} prediction to contribute to market data!`);
    }

    // Data source info
    insights.push(`\n DATA SOURCE: ${marketPredictions.length} predictions from ${uniqueUsers} users across ${uniqueLocations} locations`);

    return insights.join('\n');
  };

  const getCurrentPrices = () => {
    return hogTypes.map(type => {
      const typePredictions = predictions.filter(pred => 
        pred.params?.hogType === type.value
      );

      let price = type.defaultPrice;
      let hasMarketData = false;
      let predictionCount = 0;

      if (typePredictions.length > 0) {
        const totalPrice = typePredictions.reduce((sum, pred) => 
          sum + parseFloat(pred.result?.predicted_price), 0
        );
        price = (totalPrice / typePredictions.length).toFixed(2);
        hasMarketData = true;
        predictionCount = typePredictions.length;
      }

      const userHasPrediction = typePredictions.some(pred => 
        pred.userEmail === user?.email
      );

      return {
        type: type.label,
        price: price,
        hasMarketData: hasMarketData,
        userHasPrediction: userHasPrediction,
        predictionCount: predictionCount,
        isDefaultPrice: !hasMarketData
      };
    });
  };

  const handleHogTypeChange = (hogType) => {
    setSelectedHogType(hogType);
  };

  const toggleDataSource = () => {
    setDataSource(prev => prev === 'market' ? 'user' : 'market');
  };

  const getUserDisplayName = () => {
    if (userData) {
      if (userData.fullName && userData.fullName.trim() !== '') {
        return userData.fullName;
      }
      if (userData.username && userData.username.trim() !== '') {
        return userData.username;
      }
    }
    
    if (user?.displayName && user.displayName.trim() !== '') {
      return user.displayName;
    }
    
    if (user?.email) {
      return user.email.split('@')[0];
    }
    
    return 'User';
  };

  const getUserLocation = () => {
    if (userData?.location) {
      return userData.location.charAt(0).toUpperCase() + userData.location.slice(1);
    }
    return 'Calapan City';
  };

  const getUserType = () => {
    if (userData?.userType) {
      return userData.userType.charAt(0).toUpperCase() + userData.userType.slice(1);
    }
    return 'Farmer';
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: true },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `₱${context.parsed.y}/kg`;
          }
        }
      }
    },
    scales: {
      x: { 
        ticks: { font: { size: 11 } },
        title: { display: true, text: 'Timeline' }
      },
      y: { 
        beginAtZero: false, 
        ticks: { 
          font: { size: 11 },
          callback: function(value) {
            return '₱' + value;
          }
        },
        title: { display: true, text: 'Price (₱/kg)' }
      }
    }
  };

  const styles = {
    dashboard: {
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
      padding: '35px 18px',
      boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)',
      position: 'fixed',
      top: 0,
      bottom: 0,
      left: 0,
      zIndex: 1000,
      overflow: 'auto'
    },
    sidebarTitle: {
      fontSize: '2em',
      marginBottom: '35px',
      fontWeight: 'bold',
      color: '#ffffff'
    },
    sidebarButton: {
      background: 'transparent',
      border: 'none',
      color: 'white',
      fontSize: '1.5em',
      padding: '20px 40px',
      margin: '30px 0',
      width: '100%',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'background 0.2s ease',
      borderRadius: '8px'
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
      padding: isMobile ? '20px 20px 60px' : '4% 5% 8%',
      textAlign: 'left',
      color: '#fff',
      borderRadius: '15px',
      marginBottom: '20px',
      boxShadow: '0 8px 25px rgba(224, 0, 90, 0.2)'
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
      color: '#ffffff',
      marginBottom: '5px'
    },
    userInfo: {
      fontSize: isMobile ? '0.8em' : '0.9em',
      opacity: 0.9,
      marginTop: '8px',
      fontStyle: 'italic'
    },
    dataSourceToggle: {
      background: 'rgba(255, 255, 255, 0.2)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      color: 'white',
      padding: '8px 15px',
      borderRadius: '20px',
      cursor: 'pointer',
      fontSize: '0.8em',
      marginTop: '10px',
      fontWeight: '600',
      transition: 'all 0.3s ease'
    },
    hogTypeSelector: {
      marginBottom: '20px',
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap',
      justifyContent: isMobile ? 'center' : 'flex-start'
    },
    hogTypeButton: {
      padding: isMobile ? '8px 16px' : '10px 20px',
      border: '2px solid #e0005a',
      background: 'white',
      color: '#e0005a',
      borderRadius: '25px',
      cursor: 'pointer',
      fontSize: isMobile ? '0.8em' : '0.9em',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      minWidth: isMobile ? '100px' : '120px'
    },
    hogTypeButtonActive: {
      background: '#e0005a',
      color: 'white',
      transform: 'scale(1.05)'
    },
    predictionCard: {
      background: '#fff',
      borderRadius: '15px',
      padding: isMobile ? '20px' : '25px',
      textAlign: 'center',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
      marginBottom: '25px',
      border: '2px solid #f0f0f0'
    },
    predictionH3: {
      fontSize: isMobile ? '1.1em' : '1.3em',
      fontWeight: 600,
      marginBottom: '15px',
      color: '#333'
    },
    price: {
      fontSize: isMobile ? '2em' : '2.5em',
      fontWeight: 700,
      color: '#e0005a',
      margin: '10px 0'
    },
    trend: {
      marginTop: '10px',
      fontSize: isMobile ? '0.8em' : '0.9em',
      backgroundColor: '#f8f9fa',
      padding: '8px 15px',
      borderRadius: '20px',
      display: 'inline-block',
      fontWeight: 500,
      color: '#666'
    },
    mlBadge: {
      background: '#4CAF50',
      color: 'white',
      padding: '4px 12px',
      borderRadius: '15px',
      fontSize: '0.7em',
      marginLeft: '10px',
      fontWeight: '600'
    },
    marketBadge: {
      background: '#2196F3',
      color: 'white',
      padding: '4px 12px',
      borderRadius: '15px',
      fontSize: '0.7em',
      marginLeft: '10px',
      fontWeight: '600'
    },
    livePrices: {
      background: '#fff',
      borderRadius: '15px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
      padding: isMobile ? '20px' : '25px',
      marginBottom: '25px'
    },
    livePricesH3: {
      fontSize: isMobile ? '1.1em' : '1.3em',
      fontWeight: 600,
      marginBottom: '20px',
      color: '#333'
    },
    priceItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: isMobile ? '0.9em' : '1em',
      margin: '12px 0',
      padding: '10px 0',
      borderBottom: '1px solid #f0f0f0'
    },
    priceItemLast: {
      borderBottom: 'none'
    },
    priceItemSpan: {
      color: '#e0005a',
      fontWeight: 600,
      fontSize: isMobile ? '1em' : '1.1em'
    },
    marketBadgeSmall: {
      background: '#2196F3',
      color: 'white',
      padding: '2px 8px',
      borderRadius: '10px',
      fontSize: '0.7em',
      marginLeft: '8px',
      fontWeight: '500'
    },
    userBadge: {
      background: '#4CAF50',
      color: 'white',
      padding: '2px 8px',
      borderRadius: '10px',
      fontSize: '0.7em',
      marginLeft: '8px',
      fontWeight: '500'
    },
    defaultBadge: {
      background: '#ff9800',
      color: 'white',
      padding: '2px 8px',
      borderRadius: '10px',
      fontSize: '0.7em',
      marginLeft: '8px',
      fontWeight: '500'
    },
    countBadge: {
      background: '#666',
      color: 'white',
      padding: '2px 6px',
      borderRadius: '8px',
      fontSize: '0.6em',
      marginLeft: '4px',
      fontWeight: '500'
    },
    chartSection: {
      background: '#fff',
      borderRadius: '15px',
      padding: isMobile ? '20px' : '25px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
      marginBottom: isMobile ? '70px' : '25px'
    },
    chartH3: {
      fontSize: isMobile ? '1.1em' : '1.3em',
      fontWeight: 600,
      marginBottom: '20px',
      color: '#333'
    },
    insight: {
      fontSize: isMobile ? '0.85em' : '0.95em',
      backgroundColor: '#e3f2fd',
      color: '#1565c0',
      padding: '15px',
      borderRadius: '10px',
      marginTop: '20px',
      lineHeight: '1.5',
      whiteSpace: 'pre-line',
      borderLeft: '4px solid #2196F3'
    },
    loadingText: {
      textAlign: 'center',
      color: '#666',
      padding: '40px',
      fontSize: '1.1em'
    },
    noDataMessage: {
      textAlign: 'center',
      color: '#666',
      padding: '40px',
      fontSize: '1em',
      fontStyle: 'italic'
    }
  };

  if (loading) {
    return (
      <div style={styles.dashboard}>
        {!isMobile && (
          <aside style={styles.sidebar}>
            <h2 style={styles.sidebarTitle}>PORKCAST</h2>
            <button style={{...styles.sidebarButton, ...styles.navActive}}>
              Dashboard
            </button>
            <button style={styles.sidebarButton} onClick={() => onNavigate('predict')}>
              Predict
            </button>
            <button style={styles.sidebarButton} onClick={() => onNavigate('alerts')}>
              Alerts
            </button>
            <button style={styles.sidebarButton} onClick={() => onNavigate('profile')}>
              Profile
            </button>
          </aside>
        )}

        <main style={styles.mainContent}>
          <div style={styles.welcomeSection}>
            <h2 style={styles.welcomeH2}>Hello, {getUserDisplayName()}!</h2>
            <p style={styles.welcomeP}> Loading market intelligence data...</p>
          </div>
          <div style={styles.loadingText}>
            <p> Analyzing {predictions.length} market predictions...</p>
          </div>
        </main>

        {isMobile && (
          <nav style={styles.mobileNav}>
            <button 
              style={{...styles.mobileNavButton, ...styles.mobileNavActive}}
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
    <div style={styles.dashboard}>
      {/* SIDEBAR NAVIGATION - ONLY ON DESKTOP */}
      {!isMobile && (
        <aside style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>PORKCAST</h2>
          <button style={{...styles.sidebarButton, ...styles.navActive}}>
            Dashboard
          </button>
          <button style={styles.sidebarButton} onClick={() => onNavigate('predict')}>
            Predict
          </button>
          <button style={styles.sidebarButton} onClick={() => onNavigate('alerts')}>
            Alerts
          </button>
          <button style={styles.sidebarButton} onClick={() => onNavigate('profile')}>
            Profile
          </button>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <main style={styles.mainContent}>
        {/* WELCOME SECTION */}
        <div style={styles.welcomeSection}>
          <h2 style={styles.welcomeH2}>
            Hello, {getUserDisplayName()}!
          </h2>
          <p style={styles.welcomeP}>
          </p>
          
          <div style={styles.userInfo}>
            {getUserType()} • {getUserLocation()}
            {userData?.profileCompletedAt && ` • Joined ${formatDate(userData.profileCompletedAt)}`}
          </div>
          
          {predictions.length > 0 ? (
            <div style={styles.userInfo}>
              Analyzing {predictions.length} market predictions from {new Set(predictions.map(p => p.userEmail)).size} users
            </div>
          ) : (
            <div style={styles.userInfo}>
              Generate your first prediction to contribute to market data!
            </div>
          )}
        </div>

        {}
        <div style={styles.hogTypeSelector}>
          {hogTypes.map((type) => (
            <button
              key={type.value}
              style={{
                ...styles.hogTypeButton,
                ...(selectedHogType === type.value ? styles.hogTypeButtonActive : {})
              }}
              onClick={() => handleHogTypeChange(type.value)}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* PREDICTION CARD */}
        <div style={styles.predictionCard}>
          <h3 style={styles.predictionH3}>
            {currentPrediction ? 'Latest Market Prediction' : 'Market Intelligence'}
            {currentPrediction?.confidence && (
              <span style={{fontSize: '0.7em', color: '#666', marginLeft: '10px'}}>
                ({(currentPrediction.confidence * 100).toFixed(1)}% confidence)
              </span>
            )}
          </h3>
          <div style={styles.price}>
            {currentPrediction ? `₱${currentPrediction.price} / kg` : 'No market data yet'}
          </div>
          <p>
            {hogTypes.find(t => t.value === selectedHogType)?.label} in {currentPrediction?.location || 'Various Locations'}
            {currentPrediction?.isUserPrediction && <span style={styles.userBadge}>YOUR PREDICTION</span>}
          </p>
          <div style={styles.trend}>
            {currentPrediction ? (
              `Machine Learning • ${currentPrediction.userEmail ? `By: ${currentPrediction.userEmail.split('@')[0]}` : 'Market Data'}`
            ) : (
              'Contribute to market data by generating predictions!'
            )}
            {currentPrediction?.date && ` • Updated: ${formatDate(currentPrediction.date)}`}
          </div>
        </div>

        {/* LIVE PRICES */}
        <div style={styles.livePrices}>
          <h3 style={styles.livePricesH3}>
            Current Market Prices
            <span style={{fontSize: '0.7em', color: '#666', marginLeft: '10px'}}>
              (Market Averages)
            </span>
          </h3>
          {getCurrentPrices().map((item, index, array) => (
            <div key={item.type} style={{
              ...styles.priceItem,
              ...(index === array.length - 1 ? styles.priceItemLast : {})
            }}>
              <span>
                {item.type}
                {item.hasMarketData && <span style={styles.marketBadgeSmall}>PREDICTION</span>}
                {item.isDefaultPrice && <span style={styles.defaultBadge}>DEFAULT</span>}
                {item.predictionCount > 0 && <span style={styles.countBadge}>{item.predictionCount}</span>}
              </span>
              <span style={styles.priceItemSpan}>₱{item.price} / kg</span>
            </div>
          ))}
        </div>

        {/* PRICE TREND CHART */}
        <div style={styles.chartSection}>
          <h3 style={styles.chartH3}>
            Market Trend - {hogTypes.find(t => t.value === selectedHogType)?.label}
          </h3>
          
          {predictions.filter(p => p.params?.hogType === selectedHogType).length > 0 ? (
            <>
              <Line data={getChartData()} options={chartOptions} />
              <p style={styles.insight}>
                <b>MARKET INTELLIGENCE:</b> {getInsight()}
              </p>
            </>
          ) : (
            <div style={styles.noDataMessage}>
              <p>No market data available for {selectedHogType}</p>
              <p>Generate predictions to build market intelligence!</p>
            </div>
          )}
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION - ONLY SHOW ON MOBILE */}
      {isMobile && (
        <nav style={styles.mobileNav}>
          <button 
            style={{...styles.mobileNavButton, ...styles.mobileNavActive}}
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

export default UserDashboard;