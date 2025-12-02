import React, { useState } from 'react';

const AboutPage = ({ onNavigate }) => {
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
    list: {
      color: '#555',
      lineHeight: '1.8',
      marginLeft: '20px'
    },
    teamGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '20px',
      marginTop: '20px'
    },
    teamMember: {
      background: '#f8f9fa',
      padding: '25px',
      borderRadius: '15px',
      textAlign: 'center',
      border: '1px solid #ffe0ef',
      transition: 'transform 0.3s ease',
      boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
    },
    teamMemberHover: {
      transform: 'translateY(-5px)'
    },
    memberRole: {
      fontSize: '1rem',
      fontWeight: '600',
      marginBottom: '8px',
      color: '#e0005a'
    },
    memberName: {
      fontSize: '0.9rem',
      color: '#333',
      fontWeight: '500'
    },
    techStack: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '10px',
      marginTop: '10px'
    },
    techItem: {
      background: '#e0005a',
      color: '#fff',
      padding: '8px 15px',
      borderRadius: '20px',
      fontSize: '0.8rem',
      fontWeight: '500'
    }
  };

  const [hoveredBack, setHoveredBack] = useState(false);
  const [hoveredMember, setHoveredMember] = useState(null);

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
        
        <h1 style={styles.title}>About PorkCast</h1>
        
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Our Mission</h2>
          <p style={styles.text}>
            PorkCast is an innovative platform designed to revolutionize the swine industry 
            in the Philippines through accurate price predictions and market intelligence. 
            We leverage advanced machine learning algorithms to provide hog farmers, traders, 
            and stakeholders with reliable price forecasts.
          </p>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>What We Do</h2>
          <ul style={styles.list}>
            <li>Real-time hog price predictions for different categories (Grower, Piglets, Dressed)</li>
            <li>Automated price alert system</li>
            <li>Market trend analysis and insights</li>
            <li>Regional price monitoring (Oriental Mindoro focus)</li>
            <li>Data-driven decision support tools</li>
          </ul>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Development Team</h2>
          <p style={styles.text}>
            This project is developed by BS Information Technology students from 
            Mindoro State University - Main Campus as part of our commitment to 
            leveraging technology for agricultural advancement.
          </p>
          
          <div style={styles.teamGrid}>
            {[
              { role: 'System Architecture', name: 'Rei Ann D. Tenorio' },
              { role: 'Frontend Developer', name: 'Ritney Jean A. Agpalasin' },
              { role: 'Backend Developer', name: 'Lizzie S. Lorenzo' },
              { role: 'Data Analyst', name: 'Mary Jane M. Umandal' }
            ].map((member, index) => (
              <div 
                key={index}
                style={{
                  ...styles.teamMember,
                  ...(hoveredMember === index && styles.teamMemberHover)
                }}
                onMouseEnter={() => setHoveredMember(index)}
                onMouseLeave={() => setHoveredMember(null)}
              >
                <div style={styles.memberRole}>{member.role}</div>
                <div style={styles.memberName}>{member.name}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Technology Stack</h2>
          <p style={styles.text}>
            We built PorkCast using modern web technologies:
          </p>
          <div style={styles.techStack}>
            {['React.js', 'Firebase', 'Machine Learning', 'Chart.js'].map((tech, index) => (
              <span key={index} style={styles.techItem}>
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;