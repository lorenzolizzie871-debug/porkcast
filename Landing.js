import React, { useState, useEffect } from 'react';
import Logo from '../assets/porkcast-logo.png';

const LandingPage = ({ onNavigate }) => {
  const [showLanding, setShowLanding] = useState(false);
  
  const backgroundImageUrl = '/images/porkcast-bg.jpg';

  useEffect(() => {
    const timer = setTimeout(() => setShowLanding(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      textAlign: 'center',
      backgroundImage: `url('${backgroundImageUrl}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      padding: '20px',
      fontFamily: "'Poppins', sans-serif",
      position: 'relative',
    },
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.85)',
      zIndex: 1,
    },
    content: {
      maxWidth: '800px',
      width: '100%',
      position: 'relative',
      zIndex: 2,
    },
    logo: { 
      width: '150px', 
      height: '150px', 
      marginBottom: '0px',
      marginTop: '5px',
      filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))'
    },
    title: { 
      fontSize: '3.5rem', 
      fontWeight: 'bold', 
      marginBottom: '10px',
      color: '#e0005a',
      textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
    },
    subtitle: { 
      fontSize: '1.4rem', 
      marginBottom: '30px',
      color: '#333',
      fontWeight: '500'
    },
    tagline: {
      fontSize: '1.1rem',
      marginBottom: '40px',
      lineHeight: '1.6',
      maxWidth: '600px',
      margin: '0 auto 40px',
      color: '#555',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      padding: '20px',
      borderRadius: '10px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
    },
    button: {
      padding: '15px 30px',
      background: 'transparent',
      color: '#e0005a',
      border: '2px solid #e0005a',
      borderRadius: '50px',
      cursor: 'pointer',
      margin: '8px',
      fontSize: '1rem',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      minWidth: '160px',
      backdropFilter: 'blur(10px)',
      backgroundColor: 'rgba(255, 255, 255, 0.9)'
    },
    buttonHover: {
      background: '#e0005a',
      color: '#fff',
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(224, 0, 90, 0.4)'
    },
    buttonsContainer: {
      display: 'flex',
      gap: '15px',
      flexWrap: 'wrap',
      justifyContent: 'center',
      marginBottom: '40px'
    },
    features: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '20px',
      marginTop: '50px',
      padding: '20px'
    },
    featureCard: {
      background: 'rgba(255, 255, 255, 0.95)',
      padding: '25px',
      borderRadius: '15px',
      border: '1px solid #ffe0ef',
      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      backdropFilter: 'blur(10px)'
    },
    featureCardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 12px 35px rgba(0,0,0,0.2)'
    },
    featureIcon: {
      fontSize: '2.5rem',
      marginBottom: '15px',
      color: '#e0005a'
    },
    featureTitle: {
      fontSize: '1.2rem',
      fontWeight: '600',
      marginBottom: '10px',
      color: '#333'
    },
    featureText: {
      fontSize: '0.9rem',
      color: '#666',
      lineHeight: '1.5'
    },
    footer: {
      marginTop: '50px',
      padding: '20px',
      borderTop: '1px solid rgba(255, 224, 239, 0.5)',
      width: '100%',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderRadius: '10px',
      backdropFilter: 'blur(10px)'
    },
    developerText: {
      fontSize: '0.9rem',
      color: '#666',
      marginTop: '10px',
      fontWeight: '500'
    },
    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '50vh'
    },
    loadingLogo: {
      width: '120px',
      height: '120px',
      marginBottom: '20px',
      filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
      animation: 'pulse 1.5s infinite'
    },
    loadingText: {
      fontSize: '1.2rem',
      color: '#e0005a',
      fontWeight: '600',
      marginTop: '20px'
    }
  };

  const [hoveredGetStarted, setHoveredGetStarted] = useState(false);
  const [hoveredAbout, setHoveredAbout] = useState(false);
  const [hoveredHelp, setHoveredHelp] = useState(false);
  const [hoveredTerms, setHoveredTerms] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState(null);

  const features = [
    {
      title: 'Price Predictions',
      text: 'Accurate hog price forecasts using machine learning and historical market data'
    },
    {
      title: 'Smart Alerts',
      text: 'Get notified when prices reach your target levels with automated monitoring'
    },
    {
      title: 'Market Analytics',
      text: 'Comprehensive market insights and trend analysis for better decision making'
    },
    {
      title: 'Local Focus',
      text: 'Specifically designed for Oriental Mindoro and Philippine market conditions'
    }
  ];

  const loadingAnimation = `
    @keyframes pulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); }
    }
  `;

  return (
    <div style={styles.container}>
      {/* Add loading animation styles */}
      <style>{loadingAnimation}</style>
      
      {/* Overlay for better readability */}
      <div style={styles.overlay}></div>
      
      <div style={styles.content}>
        {!showLanding ? (
          <div style={styles.loadingContainer}>
            <img src={Logo} alt="PorkCast Logo" style={styles.loadingLogo} />
            <h1 style={styles.title}>PORKCAST</h1>
            <p style={styles.loadingText}>Loading...</p>
          </div>
        ) : (
          <>
            <img src={Logo} alt="PorkCast Logo" style={styles.logo} />
            <h1 style={styles.title}>PORKCAST</h1>
            <p style={styles.subtitle}>Smart Swine Price Predictions</p>
            <p style={styles.tagline}>
              Advanced AI-powered platform for accurate hog price forecasting, 
              market analysis, and intelligent price alerts for Filipino swine industry stakeholders.
            </p>

            <div style={styles.buttonsContainer}>
              {/* Get Started Button */}
              <button 
                style={{
                  ...styles.button,
                  ...(hoveredGetStarted && styles.buttonHover)
                }}
                onClick={() => onNavigate('login')}
                onMouseEnter={() => setHoveredGetStarted(true)}
                onMouseLeave={() => setHoveredGetStarted(false)}
              >
                Get Started
              </button>
              
              {/* About Button */}
              <button 
                style={{
                  ...styles.button,
                  ...(hoveredAbout && styles.buttonHover)
                }}
                onClick={() => onNavigate('about')}
                onMouseEnter={() => setHoveredAbout(true)}
                onMouseLeave={() => setHoveredAbout(false)}
              >
                About
              </button>
              
              {/* Help Button */}
              <button 
                style={{
                  ...styles.button,
                  ...(hoveredHelp && styles.buttonHover)
                }}
                onClick={() => onNavigate('help')}
                onMouseEnter={() => setHoveredHelp(true)}
                onMouseLeave={() => setHoveredHelp(false)}
              >
                Help
              </button>
              
              {/* Terms Button */}
              <button 
                style={{
                  ...styles.button,
                  ...(hoveredTerms && styles.buttonHover)
                }}
                onClick={() => onNavigate('terms')}
                onMouseEnter={() => setHoveredTerms(true)}
                onMouseLeave={() => setHoveredTerms(false)}
              >
                Terms
              </button>
            </div>

            <div style={styles.features}>
              {features.map((feature, index) => (
                <div 
                  key={index}
                  style={{
                    ...styles.featureCard,
                    ...(hoveredFeature === index && styles.featureCardHover)
                  }}
                  onMouseEnter={() => setHoveredFeature(index)}
                  onMouseLeave={() => setHoveredFeature(null)}
                >
                  <div style={styles.featureIcon}>{feature.icon}</div>
                  <div style={styles.featureTitle}>{feature.title}</div>
                  <div style={styles.featureText}>{feature.text}</div>
                </div>
              ))}
            </div>

            <div style={styles.footer}>
              <p style={styles.developerText}>
                Developed by: BSIT Students - MinSU Main Campus
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LandingPage;