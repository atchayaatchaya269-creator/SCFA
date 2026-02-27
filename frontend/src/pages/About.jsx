import React from 'react';

const About = () => {
    return (
        <div className="about-page" style={styles.page}>
            <div className="container">
                <div style={styles.heroSection}>
                    <h1 style={styles.heading}>About SCFA</h1>
                    <p style={styles.subheading}>
                        Empowering businesses to understand their customers through the power of Artificial Intelligence.
                    </p>
                </div>

                <div style={styles.contentSection}>
                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>Our Mission</h2>
                        <p style={styles.text}>
                            At Smart Customer Feedback Analyzer (SCFA), our mission is to bridge the gap between customer opinions and business actions. We believe that every piece of feedback holds valuable insights that can drive product innovation and improve customer satisfaction.
                        </p>
                    </div>

                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>What We Do</h2>
                        <p style={styles.text}>
                            We utilize state-of-the-art Natural Language Processing (NLP) models to automatically analyze customer reviews. Our system detects Sentiment, identifies key Aspects (like Quality, Price, Support), and categorizes User Intent, transforming unstructured text into clear, actionable data visualizations.
                        </p>
                    </div>

                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>Who We Are</h2>
                        <p style={styles.text}>
                            We are a team of passionate developers, data scientists, and UX designers dedicated to building the next generation of feedback analytics tools. We strive for accuracy, speed, and simplicity in everything we build.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: {
        padding: '80px 0',
        backgroundColor: '#ffffff',
        minHeight: '80vh'
    },
    heroSection: {
        textAlign: 'center',
        marginBottom: '60px',
        maxWidth: '800px',
        margin: '0 auto 60px auto'
    },
    heading: {
        fontSize: '3rem',
        color: '#1e293b',
        marginBottom: '20px',
        fontWeight: '800'
    },
    subheading: {
        fontSize: '1.25rem',
        color: '#64748b',
        lineHeight: '1.6'
    },
    contentSection: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '40px'
    },
    card: {
        padding: '40px',
        backgroundColor: '#f8fafc',
        borderRadius: '12px',
        borderLeft: '4px solid var(--accent-color)', /* Teal border accent */
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
    },
    cardTitle: {
        fontSize: '1.5rem',
        marginBottom: '15px',
        color: '#334155',
        fontWeight: '700'
    },
    text: {
        color: '#475569',
        lineHeight: '1.7',
        fontSize: '1rem'
    }
};

export default About;
