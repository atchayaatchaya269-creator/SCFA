import React, { useState, useEffect } from 'react';
import { getReviews } from '../../services/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { FaBolt, FaUsers, FaFileAlt, FaCog } from 'react-icons/fa';
import { motion } from 'framer-motion';

const AdminOverview = () => {
    const [loading, setLoading] = useState(true);
    const [analyticsData, setAnalyticsData] = useState([]);
    const [sentimentData, setSentimentData] = useState([]);
    const [recentReviews, setRecentReviews] = useState([]);

    const COLORS = ['#00C49F', '#FFBB28', '#FF8042'];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await getReviews();
            processData(res.data.reviews || []);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch reviews", err);
            setLoading(false);
        }
    };

    const processData = (data) => {
        // Analytics
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        const analytics = last7Days.map(date => ({
            name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
            reviews: data.filter(r => new Date(r.createdAt).toISOString().split('T')[0] === date).length
        }));
        setAnalyticsData(analytics);

        // Sentiment
        const sentimentCounts = data.reduce((acc, curr) => {
            acc[curr.sentiment] = (acc[curr.sentiment] || 0) + 1;
            return acc;
        }, {});

        const sentimentChart = [
            { name: 'Positive', value: sentimentCounts['Positive'] || 0 },
            { name: 'Neutral', value: sentimentCounts['Neutral'] || 0 },
            { name: 'Negative', value: sentimentCounts['Negative'] || 0 },
        ];
        setSentimentData(sentimentChart);

        // Recent Reviews
        setRecentReviews([...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5));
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

    return (
        <motion.div
            className="admin-overview"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <h2 style={styles.pageHeader}>Dashboard Overview</h2>

            <div style={styles.statsRow}>
                {/* Analytics */}
                <motion.div variants={itemVariants} style={styles.card}>
                    <h3 style={styles.cardTitle}>Analytics Overview</h3>
                    <div style={{ height: '200px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Bar dataKey="reviews" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Sentiment */}
                <motion.div variants={itemVariants} style={styles.card}>
                    <h3 style={styles.cardTitle}>Sentiment Distribution</h3>
                    <div style={{ height: '200px', width: '100%' }}>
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
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* Quick Actions */}
            <h3 style={styles.sectionTitle}>Quick Actions</h3>
            <motion.div variants={itemVariants} style={styles.quickActionsGrid}>
                <QuickActionCard icon={<FaBolt />} label="Manage Reviews" color="#f59e0b" />
                <QuickActionCard icon={<FaUsers />} label="Manage Users" color="#8b5cf6" />
                <QuickActionCard icon={<FaFileAlt />} label="Generate Report" color="#ec4899" />
                <QuickActionCard icon={<FaCog />} label="Settings" color="#64748b" />
            </motion.div>

            {/* Recent Reviews Table */}
            <motion.div variants={itemVariants} style={styles.tableCard}>
                <h3 style={styles.cardTitle}>Recent Reviews</h3>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>DATE</th>
                            <th style={styles.th}>PRODUCT</th>
                            <th style={styles.th}>SENTIMENT</th>
                            <th style={styles.th}>STATUS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ ...styles.td, textAlign: 'center' }}>Loading data...</td></tr>
                        ) : recentReviews.length === 0 ? (
                            <tr><td colSpan="5" style={{ ...styles.td, textAlign: 'center' }}>No reviews found.</td></tr>
                        ) : (
                            recentReviews.map((review) => (
                                <tr key={review._id} style={styles.tr}>
                                    <td style={styles.td}>#{review._id.slice(-6)}</td>
                                    <td style={styles.td}>{new Date(review.createdAt).toLocaleDateString()}</td>
                                    <td style={styles.td}>General</td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.badge,
                                            backgroundColor: review.sentiment === 'Positive' ? '#dcfce7' : review.sentiment === 'Negative' ? '#fee2e2' : '#f3f4f6',
                                            color: review.sentiment === 'Positive' ? '#166534' : review.sentiment === 'Negative' ? '#991b1b' : '#374151'
                                        }}>
                                            {review.sentiment}
                                        </span>
                                    </td>
                                    <td style={styles.td}>Open</td>
                                </tr>
                            )))}
                    </tbody>
                </table>
            </motion.div>
        </motion.div>
    );
};

const QuickActionCard = ({ icon, label, color }) => (
    <motion.div
        whileHover={{ y: -5, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
        whileTap={{ scale: 0.95 }}
        className="feature-card"
        style={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            padding: '30px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.2)'
        }}
    >
        <div style={{ ...styles.actionIcon, color: color, backgroundColor: `${color}20` }}>
            {icon}
        </div>
        <span style={styles.actionLabel}>{label}</span>
    </motion.div>
);

const styles = {
    pageHeader: { marginBottom: '30px', color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.2)' },
    statsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255,255,255,0.2)'
    },
    cardTitle: { fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '20px', marginTop: 0 },
    sectionTitle: { fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '20px', textAlign: 'center', textShadow: '0 2px 4px rgba(0,0,0,0.2)' },
    quickActionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' },

    actionIcon: { fontSize: '1.5rem', marginBottom: '10px', padding: '12px', borderRadius: '10px' },
    actionLabel: { fontWeight: '600', color: '#334155', fontSize: '0.95rem' },
    tableCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255,255,255,0.2)'
    },
    table: { width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' },
    th: { textAlign: 'left', color: '#64748b', fontSize: '0.85rem', fontWeight: '700', padding: '10px 20px', textTransform: 'uppercase', letterSpacing: '0.5px' },
    tr: {},
    td: { padding: '15px 20px', color: '#334155', fontSize: '0.95rem', fontWeight: '500', borderBottom: '1px solid #f1f5f9' },
    badge: { padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }
};

export default AdminOverview;
