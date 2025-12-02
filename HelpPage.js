// Components/HelpPage.js
import React, { useState } from 'react';

const HelpPage = ({ onNavigate }) => {
  const styles = {
    container: {
      minHeight: '100vh',
      background:  '#fcd8e8',
      padding: '40px 20px',
      fontFamily: "'Poppins', sans-serif",
    },
    content: {
      maxWidth: '800px',
      margin: '0 auto',
      background: '#fff',
      padding: '40px',
      borderRadius: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
      border: '1px solid #ffe0ef'
    },
    backButton: {
      background: '#e0005a',
      color: '#fff',
      border: 'none',
      padding: '12px 25px',
      borderRadius: '25px',
      cursor: 'pointer',
      marginBottom: '30px',
      fontSize: '1rem',
      fontWeight: '600',
      transition: 'all 0.3s ease'
    },
    backButtonHover: {
      background: '#c50050',
      transform: 'translateY(-2px)'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      marginBottom: '20px',
      textAlign: 'center',
      color: '#e0005a'
    },
    section: {
      marginBottom: '30px'
    },
    sectionTitle: {
      fontSize: '1.5rem',
      fontWeight: '600',
      marginBottom: '15px',
      color: '#333',
      borderBottom: '2px solid #ffe0ef',
      paddingBottom: '8px'
    },
    text: {
      lineHeight: '1.6',
      marginBottom: '15px',
      fontSize: '1rem',
      color: '#555'
    },
    contactInfo: {
      background: '#f8f9fa',
      padding: '25px',
      borderRadius: '15px',
      border: '1px solid #ffe0ef',
      marginTop: '20px'
    },
    faqItem: {
      background: '#f8f9fa',
      padding: '20px',
      borderRadius: '10px',
      marginBottom: '15px',
      border: '1px solid #ffe0ef'
    },
    strong: {
      color: '#e0005a',
      fontWeight: '600'
    }
  };

  const [hoveredBack, setHoveredBack] = useState(false);

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <button 
          style={{
            ...styles.backButton,
            ...(hoveredBack && styles.backButtonHover)
          }}
          onClick={() => onNavigate('landing')}
          onMouseEnter={() => setHoveredBack(true)}
          onMouseLeave={() => setHoveredBack(false)}
        >
          Back to Home
        </button>
        
        <h1 style={styles.title}>Help & Support</h1>
        
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Getting Started</h2>
          <div style={styles.faqItem}>
            <p style={styles.text}>
              <span style={styles.strong}>1. Create an Account</span><br/>
              Click "Get Started" and register with your email address.
            </p>
          </div>
          <div style={styles.faqItem}>
            <p style={styles.text}>
              <span style={styles.strong}>2. Make Predictions</span><br/>
              Navigate to the Predict page and enter hog details to get price forecasts.
            </p>
          </div>
          <div style={styles.faqItem}>
            <p style={styles.text}>
              <span style={styles.strong}>3. Set Alerts</span><br/>
              Use the Alerts page to set up price notifications for your target levels.
            </p>
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Frequently Asked Questions</h2>
          <div style={styles.faqItem}>
            <p style={styles.text}>
              <span style={styles.strong}>Q: How accurate are the price predictions?</span><br/>
              A: Our predictions are based on machine learning models trained on historical data with an average accuracy of 85-95%.
            </p>
          </div>
          <div style={styles.faqItem}>
            <p style={styles.text}>
              <span style={styles.strong}>Q: What areas do you cover?</span><br/>
              A: Currently focused on Oriental Mindoro with plans to expand nationwide.
            </p>
          </div>
          <div style={styles.faqItem}>
            <p style={styles.text}>
              <span style={styles.strong}>Q: Is there a mobile app?</span><br/>
              A: Currently web-only, but the site is mobile-responsive.
            </p>
          </div>
          <div style={styles.faqItem}>
            <p style={styles.text}>
              <span style={styles.strong}>Q: How often are predictions updated?</span><br/>
              A: Predictions are updated daily based on the latest market data.
            </p>
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Contact Us</h2>
          <p style={styles.text}>
            Have questions or need assistance? Reach out to our support team:
          </p>
          <div style={styles.contactInfo}>
            <p style={styles.text}>
              <span style={styles.strong}>Email:</span> support@porkcast.com<br/>
              <span style={styles.strong}>Phone:</span> +63 912 345 6789<br/>
              <span style={styles.strong}>Address:</span> Mindoro State University - Main Campus<br/>
              <span style={styles.strong}>Office Hours:</span> Mon-Fri, 8:00 AM - 5:00 PM
            </p>
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Technical Support</h2>
          <p style={styles.text}>
            For technical issues or bug reports, please contact our development team at:
          </p>
          <div style={styles.contactInfo}>
            <p style={styles.text}>
              <span style={styles.strong}>Email:</span> devteam@porkcast.com<br/>
              <span style={styles.strong}>Response Time:</span> Within 24-48 hours
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;