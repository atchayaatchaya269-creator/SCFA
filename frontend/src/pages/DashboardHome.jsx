import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCommentDots, FaSmile, FaFrown, FaMeh } from 'react-icons/fa';
import { getReviews } from '../services/api';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DashboardHome = () => {
    const [stats, setStats] = useState({
        total: 0,
        sentiment: '-',
        positive: 0,
        negative: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [sentimentData, setSentimentData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const res = await getReviews();
            const reviews = res.data.reviews || [];

            // Calculate Stats
            const total = reviews.length;


            // Calculate Sentiment Mode
            const sentiments = reviews.map(r => r.sentiment);
            const sentimentCounts = sentiments.reduce((acc, curr) => {
                acc[curr] = (acc[curr] || 0) + 1;
                return acc;
            }, {});

            let topSentiment = '-';
            let maxCount = 0;
            for (const [sentiment, count] of Object.entries(sentimentCounts)) {
                if (count > maxCount) {
                    topSentiment = sentiment;
                    maxCount = count;
                }
            }

            setStats({
                total,
                sentiment: topSentiment,
                positive: sentimentCounts['Positive'] || 0,
                negative: sentimentCounts['Negative'] || 0
            });

            // Prepare Chart Data
            const chartData = [
                { name: 'Positive', value: sentimentCounts['Positive'] || 0, color: '#10b981' },
                { name: 'Neutral', value: sentimentCounts['Neutral'] || 0, color: '#f59e0b' },
                { name: 'Negative', value: sentimentCounts['Negative'] || 0, color: '#ef4444' },
            ].filter(item => item.value > 0);

            if (chartData.length === 0) {
                chartData.push({ name: 'No Data', value: 1, color: '#e2e8f0' });
            }

            setSentimentData(chartData);

            // Get last 3 recent activities
            setRecentActivity(reviews.slice().reverse().slice(0, 3));
            setLoading(false);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setLoading(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: 'spring', stiffness: 100 }
        }
    };

    // Sentiment Data for Char
    // Sentiment Data for Char - REMOVED


    // Better Calculation if we have all reviews, but for now using a rough estimate or we can fetch all reviews to compute.
    // Actually, let's use the fetched reviews to calculate this correctly in fetchDashboardData

    return (
        <motion.div
            style={styles.content}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <motion.h1 variants={itemVariants} style={styles.pageTitle}>My Dashboard</motion.h1>

            <div style={styles.topRow}>
                {/* Stats Cards */}
                <div style={styles.statsGrid}>
                    <StatCard
                        variants={itemVariants}
                        number={stats.total}
                        label="Total Reviews"
                        color="#3b82f6"
                        icon={<FaCommentDots />}
                    />
                    <StatCard
                        variants={itemVariants}
                        number={stats.positive}
                        label="Positive Reviews"
                        color="#10b981"
                        icon={<FaSmile />}
                    />
                    <StatCard
                        variants={itemVariants}
                        number={stats.negative}
                        label="Negative Reviews"
                        color="#ef4444"
                        icon={<FaFrown />}
                    />
                    <StatCard
                        variants={itemVariants}
                        number={stats.sentiment}
                        label="Overall Sentiment"
                        color={stats.sentiment === 'Positive' ? '#10b981' : stats.sentiment === 'Negative' ? '#ef4444' : '#f59e0b'}
                        icon={stats.sentiment === 'Positive' ? <FaSmile /> : stats.sentiment === 'Negative' ? <FaFrown /> : <FaMeh />}
                    />
                </div>

                {/* Sentiment Chart */}
                <motion.div variants={itemVariants} style={styles.chartSection}>
                    <h3 style={styles.sectionTitle}>Sentiment Breakdown</h3>
                    <div style={{ height: '220px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={sentimentData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {sentimentData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                    itemStyle={{ color: '#1e293b' }}
                                />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* Recent Activity */}
            <motion.div variants={itemVariants} style={styles.section}>
                <h3 style={styles.sectionTitle}>Recent Activity</h3>
                <div style={styles.activityList}>
                    {loading ? (
                        <p style={{ color: '#64748b' }}>Loading activity...</p>
                    ) : recentActivity.length === 0 ? (
                        <p style={{ color: '#64748b', fontStyle: 'italic' }}>No recent activity found.</p>
                    ) : (
                        recentActivity.map((activity) => (
                            <motion.div
                                key={activity._id}
                                variants={itemVariants}
                                whileHover={{ scale: 1.01, backgroundColor: '#f8fafc' }}
                                style={styles.activityItem}
                            >
                                <div style={{
                                    ...styles.activityIcon,
                                    backgroundColor: activity.sentiment === 'Positive' ? '#dcfce7' : activity.sentiment === 'Negative' ? '#fee2e2' : '#f1f5f9',
                                    color: activity.sentiment === 'Positive' ? '#166534' : activity.sentiment === 'Negative' ? '#b91c1c' : '#475569'
                                }}>
                                    {activity.sentiment && activity.sentiment[0]}
                                </div>
                                <div style={styles.activityContent}>
                                    <p style={styles.activityText}>
                                        {activity.reviewText && activity.reviewText.length > 60
                                            ? activity.reviewText.substring(0, 60) + '...'
                                            : (activity.reviewText || 'No review text provided')}
                                    </p>
                                    <span style={styles.activityDate}>{new Date(activity.createdAt).toLocaleDateString()}</span>
                                </div>
                                <span style={{
                                    ...styles.statusBadge,
                                    backgroundColor: activity.status === 'Resolved' ? '#dcfce7' : '#fef3c7',
                                    color: activity.status === 'Resolved' ? '#166534' : '#b45309'
                                }}>
                                    {activity.status}
                                </span>
                            </motion.div>
                        ))
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

// Helper Components
const StatCard = ({ number, label, color, icon, variants }) => (
    <motion.div
        variants={variants}
        whileHover={{ y: -5, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
        className="feature-card"
        style={{
            borderTop: `4px solid ${color}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            cursor: 'pointer',
            borderRight: '1px solid rgba(255, 255, 255, 0.5)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
            borderLeft: '1px solid rgba(255, 255, 255, 0.5)',
            height: '100%'
        }}
    >
        <div style={{ fontSize: '2.5rem', color: color, marginBottom: '15px' }}>
            {icon}
        </div>
        <h3 style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0 0 5px 0', color }}>{number}</h3>
        <p style={{ color: '#64748b', fontSize: '0.95rem', fontWeight: '500' }}>{label}</p>
    </motion.div>
);

const styles = {
    content: {
        padding: '30px',
        maxWidth: '100%',
        margin: '0'
    },
    pageTitle: {
        fontSize: '1.8rem',
        fontWeight: '700',
        color: 'white', // Changed to white for contrast
        marginBottom: '30px',
        textShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    topRow: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
    },
    chartSection: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)', // Glass effect
        backdropFilter: 'blur(10px)',
        padding: '25px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
    },
    section: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)', // Glass effect
        backdropFilter: 'blur(10px)',
        padding: '25px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.5)'
    },
    sectionTitle: {
        fontSize: '1.2rem',
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: '20px',
        paddingBottom: '10px',
        borderBottom: '1px solid #e2e8f0',
        width: '100%',
        textAlign: 'center'
    },
    activityList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    activityItem: {
        display: 'flex',
        alignItems: 'center',
        padding: '15px',
        borderRadius: '8px',
        backgroundColor: 'rgba(248, 250, 252, 0.8)', // Slightly transparent
        border: '1px solid #e2e8f0'
    },
    activityIcon: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '1.2rem',
        marginRight: '15px',
        flexShrink: 0
    },
    activityContent: {
        flex: 1,
        marginRight: '15px'
    },
    activityText: {
        margin: '0 0 5px 0',
        color: '#334155',
        fontSize: '0.95rem',
        fontWeight: '500'
    },
    activityDate: {
        fontSize: '0.8rem',
        color: '#94a3b8'
    },
    statusBadge: {
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '0.75rem',
        fontWeight: '600'
    }
};

export default DashboardHome;
