import React from 'react';
import { FaComments, FaBrain, FaSearch, FaBullseye, FaChartBar, FaCogs } from 'react-icons/fa';

const Features = () => {
    const features = [
        {
            icon: <FaComments />,
            title: "Smart Review Analysis",
            description: "Automated extraction of customer feedback from various sources."
        },
        {
            icon: <FaBrain />,
            title: "AI Sentiment Detection",
            description: "Understand the emotion behind every customer review instantly."
        },
        {
            icon: <FaSearch />,
            title: "Aspect-Based Insights",
            description: "Drill down into specific product features like Quality, Price, and Service."
        },
        {
            icon: <FaBullseye />,
            title: "Intent Recognition",
            description: "Identify if a user is complaining, enquiring, or praising."
        },
        {
            icon: <FaChartBar />,
            title: "Advanced Analytics",
            description: "Visual dashboards to track trends and performance over time."
        },
        {
            icon: <FaCogs />,
            title: "Admin Control Panel",
            description: "Full management capabilities for users, reviews, and settings."
        }
    ];

    return (
        <div className="features-page" style={styles.page}>
            <div className="container">
                <div style={styles.header}>
                    <h2 style={styles.heading}>Our Key Features</h2>
                    <p style={styles.subtext}>Explore the intelligent capabilities of our AI-powered feedback analysis system.</p>
                </div>

                <div style={styles.grid}>
                    {features.map((feature, index) => (
                        <div key={index} className="feature-card-item" style={styles.card}>
                            <div style={styles.iconWrapper}>
                                {feature.icon}
                            </div>
                            <h3 style={styles.cardTitle}>{feature.title}</h3>
                            <p style={styles.cardDesc}>{feature.description}</p>
                        </div>
                    ))}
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
    header: {
        textAlign: 'center',
        marginBottom: '60px'
    },
    heading: {
        fontSize: '2.5rem',
        color: '#1e293b',
        marginBottom: '15px',
        fontWeight: '700'
    },
    subtext: {
        fontSize: '1.2rem',
        color: '#64748b'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '40px',
        maxWidth: '1100px',
        margin: '0 auto'
    },
    card: {
        backgroundColor: '#ffffff',
        padding: '40px 30px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        textAlign: 'center',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        border: '1px solid #f1f5f9',
        cursor: 'default'
    },
    iconWrapper: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: 'rgba(13, 148, 136, 0.1)', /* Soft Teal */
        color: '#0d9488', /* Teal Icon */
        fontSize: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 25px auto'
    },
    cardTitle: {
        fontSize: '1.25rem',
        fontWeight: '700',
        color: '#334155',
        marginBottom: '15px'
    },
    cardDesc: {
        color: '#64748b',
        lineHeight: '1.6',
        fontSize: '0.95rem'
    }
};

export default Features;
