// Components/TermsPage.js
import React, { useState } from 'react';

const TermsPage = ({ onNavigate }) => {
  const styles = {
    container: {
      minHeight: '100vh',
      background: '#fcd8e8',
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
      marginBottom: '30px',
      padding: '20px',
      background: '#f8f9fa',
      borderRadius: '15px',
      border: '1px solid #ffe0ef'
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
    list: {
      marginLeft: '20px',
      marginBottom: '15px',
      color: '#555',
      lineHeight: '1.8'
    },
    listItem: {
      marginBottom: '8px',
      position: 'relative',
      paddingLeft: '10px'
    },
    strong: {
      color: '#e0005a',
      fontWeight: '600'
    },
    lastUpdated: {
      textAlign: 'center',
      padding: '20px',
      background: '#f8f9fa',
      borderRadius: '10px',
      border: '1px solid #ffe0ef',
      marginTop: '30px'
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
        
        <h1 style={styles.title}>Terms of Service</h1>
        
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>1. Acceptance of Terms</h2>
          <p style={styles.text}>
            By accessing and using PorkCast, you accept and agree to be bound by the terms and provision of this agreement.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>2. Use License</h2>
          <p style={styles.text}>
            Permission is granted to temporarily use PorkCast for personal, non-commercial transitory viewing only.
            You may not:
          </p>
          <ul style={styles.list}>
            <li style={styles.listItem}>Modify or copy the materials</li>
            <li style={styles.listItem}>Use the materials for any commercial purpose</li>
            <li style={styles.listItem}>Attempt to reverse engineer any software contained</li>
            <li style={styles.listItem}>Remove any copyright or proprietary notations</li>
            <li style={styles.listItem}>Transfer the materials to another person or "mirror" the materials on any other server</li>
          </ul>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>3. Disclaimer</h2>
          <p style={styles.text}>
            The predictions and forecasts on PorkCast are for informational purposes only. 
            We do not guarantee the accuracy, completeness, or usefulness of any predictions 
            and shall not be held responsible for any trading or business decisions made 
            based on this information.
          </p>
          <p style={styles.text}>
            <span style={styles.strong}>Important:</span> Always verify prices with local markets 
            and use multiple sources before making business decisions.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>4. Limitations</h2>
          <p style={styles.text}>
            In no event shall PorkCast or its suppliers be liable for any damages 
            (including, without limitation, damages for loss of data or profit, or due to business interruption) 
            arising out of the use or inability to use the predictions and services on our platform.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>5. Data Privacy</h2>
          <p style={styles.text}>
            We collect and store user data in accordance with our Privacy Policy and 
            the Data Privacy Act of 2012. We do not sell or share personal information 
            with third parties without your explicit consent.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>6. Account Responsibilities</h2>
          <p style={styles.text}>
            You are responsible for maintaining the confidentiality of your account 
            and password and for restricting access to your computer. You agree to 
            accept responsibility for all activities that occur under your account.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>7. Governing Law</h2>
          <p style={styles.text}>
            These terms and conditions are governed by and construed in accordance with 
            the laws of the Republic of the Philippines, and you irrevocably submit to 
            the exclusive jurisdiction of the courts in that location.
          </p>
        </div>

        <div style={styles.lastUpdated}>
          <p style={styles.text}>
            <span style={styles.strong}>Last Updated:</span> December 2024
          </p>
          <p style={styles.text}>
            For any questions regarding these terms, please contact us at <span style={styles.strong}>legal@porkcast.com</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;