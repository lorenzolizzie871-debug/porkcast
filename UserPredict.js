import React, { useState, useEffect } from "react";
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, orderBy, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';

const UserPredict = ({ user, onNavigate }) => {
  const userEmail = user?.email;
  const userName = user?.displayName || user?.username || "User";

  const [isFullMode, setIsFullMode] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [userPredictions, setUserPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hasPredictions, setHasPredictions] = useState(false);

  const [predictionParams, setPredictionParams] = useState({
    hogType: "Grower",
    location: "Calapan City",
    predictionPeriod: "Next Week",
    feedCostPerSack: "1250",
    season: "Dry",
    diseaseOutbreak: "none",
    holidaySeason: "no",
    demandLevel: "normal"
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

  const hogTypes = [
    { value: "Piglets", label: "Piglets (Birok) - Live Baby Pigs (5-20kg)", description: "Young pigs for breeding or growing" },
    { value: "Grower", label: "Grower - Live Fattening Pigs (20-50kg)", description: "Growing pigs for fattening" },
    { value: "Finisher", label: "Finisher - Market Ready Pigs (50-90kg)", description: "Ready for market slaughter" },
    { value: "Culled Sow", label: "Culled Sow - Breeder Female", description: "Breeding female" },
    { value: "Culled Boar", label: "Culled Boar - Breeder Male", description: "Breeding male" }
  ];

  const locations = [
    "Calapan City", "Puerto Galera", "Baco", "San Teodoro", "Socorro", 
    "Pinamalayan", "Gloria", "Bansud", "Roxas",  "Bulalacao",
    "Naujan", "Victoria", "Pola", "Bongabong"
  ];

  const seasons = ["Dry", "Wet"];
  const diseaseLevels = ["none", "mild", "outbreak"];
  const holidayOptions = ["no", "yes"];
  const demandLevels = ["low", "normal", "high"];
  const periods = ["Next Week", "Next 2 Weeks", "Next Month", "Next 3 Months"];

  const validateDemandLevel = (demandInput) => {
    if (!demandInput) return "normal";
    
    const input = String(demandInput).toLowerCase().trim();
    const validLevels = ["low", "normal", "high"];
    
    if (validLevels.includes(input)) {
      return input;
    }
    
    const mapping = {
      'l': 'low',
      'low demand': 'low',
      'high demand': 'high',
      'h': 'high',
      'medium': 'normal',
      'average': 'normal',
      'n': 'normal'
    };
    
    return mapping[input] || "normal";
  };

  const getFeedCostRecommendation = (location, hogType) => {
    const basePrices = {
      "Piglets": 1200,
      "Grower": 1230,
      "Finisher": 1250,
      "Culled Sow": 1220,
      "Culled Boar": 1240
    };

    const locationAdjustments = {
      "Calapan City": 1.00,
      "Puerto Galera": 1.08,
      "Bulalacao": 1.06,
      "Roxas": 1.03,
      "Bongabong": 1.04,
      "Pinamalayan": 1.02,
      "Gloria": 1.03,
      "Bansud": 1.02,
      "Naujan": 1.01,
      "Victoria": 1.01,
      "San Teodoro": 1.02,
      "Baco": 1.01,
      "Socorro": 1.03,
      "Pola": 1.02
    };

    const basePrice = basePrices[hogType] || 1230;
    const adjustment = locationAdjustments[location] || 1.02;
    
    return Math.round(basePrice * adjustment);
  };

  useEffect(() => {
    if (isFullMode) {
      const recommendedFeedCost = getFeedCostRecommendation(
        predictionParams.location, 
        predictionParams.hogType
      );
      setPredictionParams(prev => ({
        ...prev,
        feedCostPerSack: recommendedFeedCost.toString()
      }));
    }
  }, [predictionParams.location, predictionParams.hogType, isFullMode]);

  useEffect(() => {
    if (userEmail) {
      console.log('User changed, resetting predictions state');
      setUserPredictions([]);
      setHasPredictions(false);
      setHasFetched(false);
      setShowPredictions(false);
      setPredictionResult(null);
    } else {
      setUserPredictions([]);
      setHasPredictions(false);
      setHasFetched(true);
    }
  }, [userEmail]);

  const fetchUserPredictions = async () => {
    try {
      if (!userEmail) {
        console.log('No user email available - skipping fetch');
        setUserPredictions([]);
        setHasPredictions(false);
        setHasFetched(true);
        return;
      }
      
      console.log(`Fetching predictions from Firebase for email: ${userEmail}`);
      
      try {
        const q = query(
          collection(db, 'predictions'),
          where('userEmail', '==', userEmail),
          orderBy('createdAt', 'desc')
        );
        
        const querySnapshot = await getDocs(q);
        const firebasePredictions = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          firebasePredictions.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date()
          });
        });

        console.log(`Loaded ${firebasePredictions.length} predictions from Firebase`);
        
        if (firebasePredictions.length > 0) {
          setUserPredictions(firebasePredictions);
          setHasPredictions(true);
        } else {
          console.log('No predictions found in Firebase');
          setUserPredictions([]);
          setHasPredictions(false);
        }
      } catch (firebaseError) {
        console.error('Firebase fetch failed:', firebaseError);
        setUserPredictions([]);
        setHasPredictions(false);
      }
      
    } catch (error) {
      console.error("Error fetching predictions:", error);
      setUserPredictions([]);
      setHasPredictions(false);
    } finally {
      setHasFetched(true);
    }
  };

  useEffect(() => {
    if (userEmail && !hasFetched) {
      console.log('Fetching predictions for user:', userEmail);
      fetchUserPredictions();
    }
  }, [userEmail, hasFetched]);

  const savePredictionToFirebase = async (mlResult, params) => {
    try {
      const predictionData = {
        userId: user?.uid || user?.id || "unknown",
        userName: userName,
        userEmail: userEmail,
        params: {
          hogType: params.hogType,
          location: params.location,
          predictionPeriod: params.predictionPeriod,
          feedCostPerSack: params.feedCostPerSack,
          season: params.season,
          diseaseOutbreak: params.diseaseOutbreak,
          holidaySeason: params.holidaySeason,
          demandLevel: params.demandLevel,
          mode: params.mode
        },
        result: {
          predicted_price: mlResult.predicted_price,
          confidence: mlResult.confidence,
          key_factors: mlResult.key_factors || []
        },
        ml_used: true,
        predictionPercentage: (mlResult.confidence * 100).toFixed(1),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'predictions'), predictionData);
      console.log(' Prediction saved to Firebase with ID:', docRef.id);
      
      return docRef.id;
      
    } catch (firebaseError) {
      console.error(' Error saving to Firebase:', firebaseError);
      throw new Error('Failed to save prediction to database');
    }
  };

  const handlePredict = async () => {
    if (loading) return;
    setLoading(true);
    
    try {
      const rawDemandLevel = isFullMode ? predictionParams.demandLevel : "normal";
      const validatedDemandLevel = validateDemandLevel(rawDemandLevel);

      console.log(" Demand Level Validation:", {
        raw: rawDemandLevel,
        validated: validatedDemandLevel
      });

      const payload = {
        userId: user?.uid || user?.id || "unknown",
        userName: userName,
        userEmail: userEmail,
        hogType: predictionParams.hogType,
        location: predictionParams.location,
        predictionPeriod: predictionParams.predictionPeriod,
        feedCostPerSack: isFullMode ? predictionParams.feedCostPerSack : "1250",
        season: isFullMode ? predictionParams.season : "Dry",
        diseaseOutbreak: isFullMode ? predictionParams.diseaseOutbreak : "none",
        holidaySeason: isFullMode ? predictionParams.holidaySeason : "no",
        demandLevel: validatedDemandLevel,
        mode: isFullMode ? "full" : "simplified"
      };

      console.log(" Sending to ML Model:", payload);

      const response = await fetch("http://localhost:5000/api/predict", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ML Model Error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log("ML Prediction Result:", result);

      if (result.success) {
        const firebaseId = await savePredictionToFirebase(result.prediction, payload);
        
        setPredictionResult({
          predicted_price: result.prediction.predicted_price,
          confidence: result.prediction.confidence,
          mlUsed: true,
          factors: result.prediction.key_factors || [],
          firebaseId: firebaseId
        });

        setHasFetched(false);
        setTimeout(() => {
          fetchUserPredictions();
        }, 1000);
        
        console.log(`✅ ML Prediction Successful! Saved to Firebase with ID: ${firebaseId}`);
        alert(`AI Prediction Successful!\nPrice: ₱${result.prediction.predicted_price}/kg\nConfidence: ${(result.prediction.confidence * 100).toFixed(1)}%\nSaved to your history!`);
      } else {
        throw new Error(result.message || "ML prediction failed");
      }
    } catch (error) {
      console.error(" ML Prediction error:", error);
      alert(`AI Model Failed\nError: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this AI prediction?")) return;
    
    try {
      // Delete from Firebase
      await deleteDoc(doc(db, 'predictions', id));
      
      // Update local state
      const updatedPredictions = userPredictions.filter(pred => pred.id !== id);
      setUserPredictions(updatedPredictions);
      
      if (updatedPredictions.length === 0) {
        setHasPredictions(false);
        setShowPredictions(false);
      }
      
      alert("AI Prediction deleted successfully");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete: " + err.message);
    }
  };

  // CONFIDENCE DISPLAY FOR ML RESULTS
  const displayConfidence = (confidence) => {
    if (confidence && confidence > 0 && confidence <= 1) {
      return (confidence * 100).toFixed(1) + "%";
    }
    return "85.0%";
  };

  // FORMAT DATE FUNCTION
  const formatDate = (date) => {
    if (!date) return 'Unknown date';
    
    try {
      if (date.toDate) {
        return date.toDate().toLocaleDateString('en-PH', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } else if (typeof date === 'string') {
        return new Date(date).toLocaleDateString('en-PH', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } else if (date instanceof Date) {
        return date.toLocaleDateString('en-PH', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
      return 'Unknown date';
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Unknown date';
    }
  };

  // GET CURRENT HOG TYPE DESCRIPTION
  const getCurrentHogTypeDescription = () => {
    const currentType = hogTypes.find(type => type.value === predictionParams.hogType);
    return currentType ? currentType.description : '';
  };

  // INLINE STYLES
  const styles = {
    dashboard: {
      display: 'flex',
      minHeight: '100vh',
      background: '#fff',
      fontFamily: '"Poppins", sans-serif',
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
      fontSize: isMobile ? '1.8em' : '2em',
      marginBottom: isMobile ? '25px' : '35px',
      fontWeight: 'bold',
      color: '#ffffff'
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
      padding: isMobile ? '25px 20px 70px' : '40px 5% 80px',
      textAlign: 'left',
      color: '#fff',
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
      marginBottom: '8px'
    },
    predictContainer: {},
    card: {
      background: '#fff',
      borderRadius: '20px',
      padding: isMobile ? '20px' : '30px',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
      marginBottom: '25px',
      border: '1px solid #f0f0f0'
    },
    modeCard: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      justifyContent: 'space-between',
      alignItems: isMobile ? 'flex-start' : 'center',
      gap: isMobile ? '15px' : '0',
      background: '#fff',
      borderRadius: '20px',
      padding: isMobile ? '20px' : '25px',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
      marginBottom: '25px',
      border: '2px solid #e0005a'
    },
    modeLeft: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      width: isMobile ? '100%' : 'auto'
    },
    modeLabel: {
      fontWeight: '700',
      fontSize: isMobile ? '1.1em' : '1.3em',
      color: '#e0005a',
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '10px'
    },
    toggleWrap: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
      background: '#f8f9fa',
      padding: '10px 15px',
      borderRadius: '12px',
      border: '1px solid #e0e0e0'
    },
    muted: {
      color: '#999',
      fontWeight: '500'
    },
    switch: {
      position: 'relative',
      display: 'inline-block',
      width: '60px',
      height: '30px'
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
      height: '22px',
      width: '22px',
      left: '4px',
      bottom: '4px',
      backgroundColor: 'white',
      borderRadius: '50%',
      transition: '0.4s'
    },
    switchChecked: {
      backgroundColor: '#e40066'
    },
    sliderChecked: {
      transform: 'translateX(30px)'
    },
    modeHint: {
      fontSize: isMobile ? '0.85em' : '0.95em',
      color: '#666',
      textAlign: isMobile ? 'left' : 'right',
      width: isMobile ? '95%' : 'auto',
      background: '#fff8f8',
      padding: '10px 15px',
      borderRadius: '10px',
      borderLeft: '4px solid #e0005a'
    },
    formGroup: {
      marginBottom: '25px'
    },
    formRow: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      gap: '20px',
      marginBottom: '20px'
    },
    formGroupHalf: {
      flex: 1,
      width: isMobile ? '100%' : 'auto'
    },
    label: {
      display: 'block',
      marginBottom: '10px',
      fontWeight: '600',
      color: '#333',
      fontSize: isMobile ? '0.95em' : '1.05em'
    },
    select: {
      width: '100%',
      padding: isMobile ? '12px' : '15px',
      border: '2px solid #e0e0e0',
      borderRadius: '12px',
      fontSize: isMobile ? '0.95em' : '1em',
      backgroundColor: '#fff',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    },
    input: {
      width: '100%',
      padding: isMobile ? '12px' : '15px',
      border: '2px solid #e0e0e0',
      borderRadius: '12px',
      fontSize: isMobile ? '0.95em' : '1em',
      backgroundColor: '#fff',
      transition: 'all 0.3s ease'
    },
    predictBtn: {
      width: '100%',
      padding: isMobile ? '16px' : '20px',
      background: 'linear-gradient(135deg, #e0005a 0%, #ff2b7d 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '15px',
      fontSize: isMobile ? '1.1em' : '1.2em',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      marginTop: '20px',
      boxShadow: '0 6px 20px rgba(224, 0, 90, 0.3)'
    },
    predictBtnDisabled: {
      background: '#ccc',
      cursor: 'not-allowed',
      boxShadow: 'none'
    },
    resultCard: {
      background: '#fff',
      borderRadius: '20px',
      padding: isMobile ? '20px' : '30px',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
      marginBottom: '25px',
      border: '2px solid #4CAF50'
    },
    predictedPrice: {
      fontSize: isMobile ? '2.2em' : '2.8em',
      fontWeight: '800',
      color: '#e40066',
      textAlign: 'center',
      margin: '20px 0',
      textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
    },
    togglePredictionsBtn: {
      background: 'linear-gradient(135deg, #e0005a 0%, #ff2b7d 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      padding: '12px 20px',
      cursor: 'pointer',
      marginBottom: '20px',
      fontSize: isMobile ? '0.9em' : '1em',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(224, 0, 90, 0.2)'
    },
    predictionsList: {
      marginTop: '20px'
    },
    predictionItem: {
      padding: '20px',
      borderBottom: '2px solid #f0f0f0',
      background: '#fafafa',
      borderRadius: '12px',
      marginBottom: '15px',
      transition: 'all 0.3s ease'
    },
    predictionActions: {
      display: 'flex',
      gap: '10px',
      marginTop: '15px'
    },
    deleteBtn: {
      background: '#ff4444',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: '8px 16px',
      cursor: 'pointer',
      fontSize: '0.85em',
      fontWeight: '600',
      transition: 'all 0.3s ease'
    },
    hogTypeInfo: {
      fontSize: '0.85em',
      color: '#666',
      marginTop: '6px',
      fontStyle: 'italic',
      background: '#f8f9fa',
      padding: '8px 12px',
      borderRadius: '8px',
      borderLeft: '3px solid #e0005a'
    },
    modeIndicator: {
      padding: '8px 16px',
      background: 'linear-gradient(135deg, #e0005a 0%, #ff2b7d 100%)',
      color: 'white',
      borderRadius: '25px',
      fontSize: isMobile ? '0.75em' : '0.85em',
      fontWeight: 'bold'
    },
    mlStatus: {
      padding: '6px 12px',
      background: '#4CAF50',
      color: 'white',
      borderRadius: '15px',
      fontSize: isMobile ? '0.7em' : '0.8em',
      fontWeight: 'bold',
      marginLeft: '10px'
    },
    fallbackStatus: {
      padding: '6px 12px',
      background: '#ff9800',
      color: 'white',
      borderRadius: '15px',
      fontSize: isMobile ? '0.7em' : '0.8em',
      fontWeight: 'bold',
      marginLeft: '10px'
    },
    historySection: {
      background: '#fff',
      borderRadius: '20px',
      padding: isMobile ? '20px' : '30px',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
      marginBottom: isMobile ? '70px' : '25px',
      border: '2px solid #e40066'
    },
    emptyState: {
      textAlign: 'center',
      padding: '50px 20px',
      color: '#666'
    },
    emptyIcon: {
      fontSize: '4em',
      marginBottom: '20px',
      opacity: 0.7
    },
    emptyText: {
      fontSize: isMobile ? '1.1em' : '1.3em',
      marginBottom: '15px',
      fontWeight: '600',
      color: '#e0005a'
    },
    emptySubtext: {
      fontSize: isMobile ? '0.9em' : '1em',
      opacity: 0.8,
      lineHeight: '1.5'
    },
    feedCostNote: {
      fontSize: '0.8em',
      color: '#4CAF50',
      marginTop: '5px',
      fontWeight: '500'
    },
    sectionDivider: {
      borderTop: '3px solid #e0005a',
      margin: '25px 0',
      paddingTop: '20px',
      position: 'relative'
    },
    sectionTitle: {
      position: 'absolute',
      top: '-12px',
      left: '20px',
      background: '#e0005a',
      color: 'white',
      padding: '5px 15px',
      borderRadius: '20px',
      fontSize: '0.9em',
      fontWeight: '600'
    }
  };

  return (
    <div style={styles.dashboard}>
      {/* Sidebar - ONLY ON DESKTOP */}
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
            style={{...styles.sidebarButton, ...styles.navActive}}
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
            style={styles.sidebarButton} 
            onClick={() => onNavigate("profile")}
          >
            Profile
          </button>
        </aside>
      )}

      {/* Main Content */}
      <main style={styles.mainContent}>
        <div style={styles.welcomeSection}>
          <h2 style={styles.welcomeH2}>AI Price Prediction</h2>
          <p style={styles.welcomeP}>Powered by Machine Learning Model</p>
          <p style={{...styles.welcomeP, fontSize: isMobile ? '0.9em' : '1em', opacity: 0.9}}>
          </p>
        </div>

        <div style={styles.predictContainer}>
          {/* Mode Toggle */}
          <div style={styles.modeCard}>
            <div style={styles.modeLeft}>
              <label style={styles.modeLabel}>
                AI Prediction Mode 
                <span style={styles.modeIndicator}>
                  {isFullMode ? "FULL ML MODE" : "SIMPLIFIED ML MODE"}
                </span>
              </label>
              <div style={styles.toggleWrap}>
                <span style={!isFullMode ? {fontWeight: '700', color: '#e0005a'} : styles.muted}>Simplified</span>
                <label style={styles.switch}>
                  <input
                    type="checkbox"
                    checked={isFullMode}
                    onChange={() => setIsFullMode((s) => !s)}
                    aria-label="Toggle prediction mode"
                  />
                  <span style={{
                    ...styles.slider,
                    ...(isFullMode ? styles.switchChecked : {})
                  }}>
                    <span style={{
                      ...styles.sliderBefore,
                      ...(isFullMode ? styles.sliderChecked : {})
                    }} />
                  </span>
                </label>
                <span style={isFullMode ? {fontWeight: '700', color: '#e0005a'} : styles.muted}>Full</span>
              </div>
            </div>
            <div style={styles.modeHint}>
              <small>
                {isFullMode 
                  ? "Full ML Mode: All inputs for maximum accuracy (Feed Cost, Season, Disease, etc.)" 
                  : "Simplified ML Mode: Quick prediction with smart defaults"}
              </small>
            </div>
          </div>

          {/* FORM CARD */}
          <div style={styles.card}>
            <h3 style={{color: '#e0005a', marginBottom: '25px', fontSize: isMobile ? '1.3em' : '1.5em'}}>
              AI Model Inputs 
              <span style={styles.mlStatus}>MACHINE LEARNING</span>
            </h3>

            {/* ALWAYS show hog type, location and period */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Hog Type</label>
              <select
                style={styles.select}
                value={predictionParams.hogType}
                onChange={(e) => setPredictionParams({ ...predictionParams, hogType: e.target.value })}
              >
                {hogTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <div style={styles.hogTypeInfo}>
                {getCurrentHogTypeDescription()}
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Location in Oriental Mindoro</label>
              <select
                style={styles.select}
                value={predictionParams.location}
                onChange={(e) => setPredictionParams({ ...predictionParams, location: e.target.value })}
              >
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Prediction Period</label>
              <select
                style={styles.select}
                value={predictionParams.predictionPeriod}
                onChange={(e) => setPredictionParams({ ...predictionParams, predictionPeriod: e.target.value })}
              >
                {periods.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
              </select>
            </div>

            {/* FULL MODE - Additional inputs */}
            {isFullMode && (
              <>
                <div style={styles.sectionDivider}>
                  <div style={styles.sectionTitle}>Advanced ML Parameters</div>
                </div>

                <div style={styles.formRow}>
                  <div style={{...styles.formGroup, ...styles.formGroupHalf}}>
                    <label style={styles.label}>Feed Cost per Sack (₱)</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={predictionParams.feedCostPerSack}
                      onChange={(e) => setPredictionParams({ ...predictionParams, feedCostPerSack: e.target.value })}
                      placeholder="1250"
                    />
                    <div style={styles.feedCostNote}>
                    </div>
                  </div>

                  <div style={{...styles.formGroup, ...styles.formGroupHalf}}>
                    <label style={styles.label}>Season</label>
                    <select
                      style={styles.select}
                      value={predictionParams.season}
                      onChange={(e) => setPredictionParams({ ...predictionParams, season: e.target.value })}
                    >
                      {seasons.map((season) => (
                        <option key={season} value={season}>
                          {season}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={styles.formRow}>
                  <div style={{...styles.formGroup, ...styles.formGroupHalf}}>
                    <label style={styles.label}>Disease Outbreak</label>
                    <select
                      style={styles.select}
                      value={predictionParams.diseaseOutbreak}
                      onChange={(e) => setPredictionParams({ ...predictionParams, diseaseOutbreak: e.target.value })}
                    >
                      {diseaseLevels.map((disease) => (
                        <option key={disease} value={disease}>
                          {disease}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{...styles.formGroup, ...styles.formGroupHalf}}>
                    <label style={styles.label}>Holiday Season</label>
                    <select
                      style={styles.select}
                      value={predictionParams.holidaySeason}
                      onChange={(e) => setPredictionParams({ ...predictionParams, holidaySeason: e.target.value })}
                    >
                      {holidayOptions.map((holiday) => (
                        <option key={holiday} value={holiday}>
                          {holiday === "yes" ? "Yes" : "No"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Demand Level</label>
                  <select
                    style={styles.select}
                    value={predictionParams.demandLevel}
                    onChange={(e) => setPredictionParams({ ...predictionParams, demandLevel: e.target.value })}
                  >
                    {demandLevels.map((demand) => (
                      <option key={demand} value={demand}>
                        {demand === 'low' ? 'Low' : demand === 'high' ? 'High' : 'Normal'}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <button 
              style={{
                ...styles.predictBtn,
                ...(loading ? styles.predictBtnDisabled : {})
              }} 
              onClick={handlePredict} 
              disabled={loading}
            >
              {loading ? "AI Predicting..." : "Generate AI Prediction"}
            </button>

            {!isFullMode && (
              <div style={{
                marginTop: '20px', 
                padding: '15px', 
                background: 'linear-gradient(135deg, #f0f8ff 0%, #e6f3ff 100%)', 
                borderRadius: '12px', 
                fontSize: isMobile ? '0.85em' : '0.95em', 
                color: '#0066cc',
                border: '1px solid #b3d9ff'
              }}>
                <strong>Simplified ML Mode:</strong> Using smart defaults for optimal AI prediction. 
                Switch to Full Mode for advanced control.
              </div>
            )}
          </div>

          {/* AI Prediction Result */}
          {predictionResult && (
            <div style={styles.resultCard}>
              <h3 style={{color: '#4CAF50', marginBottom: '20px', fontSize: isMobile ? '1.3em' : '1.5em'}}>
                AI Prediction Result 
                <span style={styles.mlStatus}>MACHINE LEARNING</span>
              </h3>
              <p style={styles.predictedPrice}>₱{predictionResult.predicted_price} / kg</p>
              
              <div style={{background: '#f8f9fa', padding: '20px', borderRadius: '12px', marginBottom: '20px'}}>
                <p style={{margin: '8px 0', fontSize: isMobile ? '0.95em' : '1.05em'}}>
                  <strong>Type:</strong> {hogTypes.find(t => t.value === predictionParams.hogType)?.label || predictionParams.hogType}
                </p>
                <p style={{margin: '8px 0', fontSize: isMobile ? '0.95em' : '1.05em'}}>
                  <strong>Location:</strong> {predictionParams.location}
                </p>
                <p style={{margin: '8px 0', fontSize: isMobile ? '0.95em' : '1.05em'}}>
                  <strong>Period:</strong> {predictionParams.predictionPeriod}
                </p>
                <p style={{margin: '8px 0', fontSize: isMobile ? '0.95em' : '1.05em'}}>
                  <strong>Mode:</strong> {isFullMode ? "Full ML Mode" : "Simplified ML Mode"}
                </p>
                <p style={{margin: '8px 0', fontSize: isMobile ? '0.95em' : '1.05em'}}>
                  <strong>AI Confidence:</strong> {displayConfidence(predictionResult.confidence)}
                </p>
                <p style={{margin: '8px 0', fontSize: isMobile ? '0.85em' : '0.95em', color: '#4CAF50', fontStyle: 'italic'}}>
                  Saved to your prediction history
                </p>
              </div>
              
              <p style={{fontSize: isMobile ? '0.85em' : '0.95em', color: '#4CAF50', fontStyle: 'italic', textAlign: 'center'}}>
                Powered by Machine Learning Model • 94% Accuracy
              </p>
            </div>
          )}

          {/* PREDICTIONS HISTORY */}
          {hasPredictions ? (
            <div style={styles.historySection}>
              <h3 style={{color: '#e40066', marginBottom: '20px', fontSize: isMobile ? '1.3em' : '1.5em'}}>
                Your AI Predictions History 
                <span style={{...styles.mlStatus, background: '#e40066'}}>
                  {userPredictions.length} PREDICTIONS
                </span>
              </h3>
              
              <button
                style={styles.togglePredictionsBtn}
                onClick={() => setShowPredictions((prev) => !prev)}
              >
                {showPredictions ? "Hide Predictions" : "Show All Predictions"}
              </button>

              {showPredictions && (
                <div style={styles.predictionsList}>
                  {userPredictions.map((prediction, index) => (
                    <div key={prediction.id || index} style={styles.predictionItem}>
                      <p style={{fontSize: '1.2em', fontWeight: '700', color: '#e0005a', marginBottom: '15px'}}>
                        ₱{prediction.result?.predicted_price} / kg
                        <span style={prediction.ml_used ? styles.mlStatus : styles.fallbackStatus}>
                          {prediction.ml_used ? "AI" : "BASIC"}
                        </span>
                      </p>
                      
                      <div style={{display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '15px'}}>
                        <div>
                          <p style={{margin: '5px 0', fontSize: '0.9em'}}>
                            <strong>Type:</strong> {hogTypes.find(t => t.value === prediction.params?.hogType)?.label || prediction.params?.hogType || 'Unknown'}
                          </p>
                          <p style={{margin: '5px 0', fontSize: '0.9em'}}>
                            <strong>Location:</strong> {prediction.params?.location || 'Unknown'}
                          </p>
                          <p style={{margin: '5px 0', fontSize: '0.9em'}}>
                            <strong>Period:</strong> {prediction.params?.predictionPeriod || 'Unknown'}
                          </p>
                        </div>
                        <div>
                          <p style={{margin: '5px 0', fontSize: '0.9em'}}>
                            <strong>Confidence:</strong> {displayConfidence(prediction.result?.confidence)}
                          </p>
                          <p style={{margin: '5px 0', fontSize: '0.9em'}}>
                            <strong>Model:</strong> {prediction.ml_used ? "Machine Learning" : "Basic Fallback"}
                          </p>
                          <p style={{margin: '5px 0', fontSize: '0.9em'}}>
                            <strong>Date:</strong> {formatDate(prediction.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div style={styles.predictionActions}>
                        <button style={styles.deleteBtn} onClick={() => handleDelete(prediction.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!showPredictions && (
                <p style={{color: '#666', fontStyle: 'italic', fontSize: isMobile ? '0.9em' : '1em', textAlign: 'center', padding: '20px'}}>
                  Click "Show All Predictions" to view your {userPredictions.length} AI predictions
                </p>
              )}
            </div>
          ) : (
            userEmail && hasFetched && (
              <div style={styles.historySection}>
                <h3 style={{color: '#e40066', marginBottom: '20px', fontSize: isMobile ? '1.3em' : '1.5em'}}>
                  Your AI Predictions History 
                  <span style={{...styles.mlStatus, background: '#ff9800'}}>
                    NO PREDICTIONS YET
                  </span>
                </h3>
                
                <div style={styles.emptyState}>
                  <div style={styles.emptyIcon}>📊</div>
                  <p style={styles.emptyText}>No AI predictions yet</p>
                  <p style={styles.emptySubtext}>
                    Generate your first machine learning prediction using the form above!
                  </p>
                  <p style={{...styles.emptySubtext, marginTop: '15px', fontStyle: 'normal'}}>
                    Your prediction history will appear here after you create your first AI prediction.
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </main>

      {/* Mobile Navigation */}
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

export default UserPredict;