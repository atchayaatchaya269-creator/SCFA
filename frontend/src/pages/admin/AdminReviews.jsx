import React, { useState, useEffect } from 'react';
import { getReviews, deleteReview } from '../../services/api';
import { FaTrash, FaEye, FaTimes, FaArrowLeft, FaUser, FaChartPie, FaChartBar } from 'react-icons/fa';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const AdminReviews = () => {
    const [allReviews, setAllReviews] = useState([]);
    const [displayedReviews, setDisplayedReviews] = useState([]);
    const [usersWithReviews, setUsersWithReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null); // If null, show user list. If set, show user's reviews.
    const [selectedReview, setSelectedReview] = useState(null); // For detail modal
    const [userStats, setUserStats] = useState({ sentiment: [], intent: [], aspects: [] });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await getReviews();
            const reviewsData = res.data.reviews || [];
            setAllReviews(reviewsData);
            processUserData(reviewsData);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch reviews", err);
            setLoading(false);
        }
    };

    const processUserData = (reviewsData) => {
        const userMap = {};
        reviewsData.forEach(review => {
            if (review.user) {
                if (!userMap[review.user._id]) {
                    userMap[review.user._id] = {
                        _id: review.user._id,
                        username: review.user.username,
                        email: review.user.email,
                        reviewCount: 0,
                        reviews: []
                    };
                }
                userMap[review.user._id].reviewCount++;
                userMap[review.user._id].reviews.push(review);
            } else {
                // Handle anonymous or deleted users if needed, for now maybe skip or group under 'Anonymous'
            }
        });
        setUsersWithReviews(Object.values(userMap));
    };

    const calculateStats = (reviews) => {
        const sentimentCount = { Positive: 0, Negative: 0, Neutral: 0, Mixed: 0 };
        const intentCount = {};
        const aspectCount = {};

        reviews.forEach(review => {
            // Sentiment
            const sentiment = review.sentiment || 'Neutral';
            sentimentCount[sentiment] = (sentimentCount[sentiment] || 0) + 1;

            // Intent
            const intent = review.intent || 'Query';
            intentCount[intent] = (intentCount[intent] || 0) + 1;

            // Aspects
            if (Array.isArray(review.aspects)) {
                review.aspects.forEach(a => {
                    const aspectName = typeof a === 'object' ? a.aspect : a;
                    aspectCount[aspectName] = (aspectCount[aspectName] || 0) + 1;
                });
            }
        });

        const sentimentData = [
            { name: 'Positive', value: sentimentCount.Positive, color: '#4ade80' },
            { name: 'Neutral', value: sentimentCount.Neutral, color: '#94a3b8' },
            { name: 'Negative', value: sentimentCount.Negative, color: '#f87171' },
            { name: 'Mixed', value: sentimentCount.Mixed, color: '#fbbf24' }
        ].filter(d => d.value > 0);

        const intentData = Object.keys(intentCount).map((key, index) => ({
            name: key, value: intentCount[key], color: ['#818cf8', '#60a5fa', '#34d399', '#f472b6'][index % 4]
        }));

        const aspectData = Object.keys(aspectCount).map(key => ({
            name: key, value: aspectCount[key]
        })).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5

        setUserStats({ sentiment: sentimentData, intent: intentData, aspects: aspectData });
    };

    const handleUserClick = (user) => {
        setSelectedUser(user);
        const userReviews = allReviews.filter(r => r.user && r.user._id === user._id);
        setDisplayedReviews(userReviews);
        calculateStats(userReviews);
    };

    const handleBackToUsers = () => {
        setSelectedUser(null);
        setDisplayedReviews([]);
        setUserStats({ sentiment: [], intent: [], aspects: [] });
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this review? This action cannot be undone.")) {
            try {
                await deleteReview(id);
                // Refresh data
                const res = await getReviews();
                const newReviews = res.data.reviews || [];
                setAllReviews(newReviews);

                // Re-calculate user data
                // Note: For efficiency in a real app we'd update local state, but re-fetching ensures sync
                processUserData(newReviews);

                // Update displayed reviews if a user is selected
                if (selectedUser) {
                    const updatedUserReviews = newReviews.filter(r => r.user && r.user._id === selectedUser._id);
                    setDisplayedReviews(updatedUserReviews);
                    calculateStats(updatedUserReviews);
                    // If user has no reviews left, maybe go back?
                    if (updatedUserReviews.length === 0) {
                        handleBackToUsers();
                    }
                }

                if (selectedReview && selectedReview._id === id) {
                    setSelectedReview(null);
                }
            } catch (err) {
                console.error("Failed to delete review", err);
                alert("Failed to delete review");
            }
        }
    };

    return (
        <div className="admin-reviews">
            <h2 style={styles.pageHeader}>
                {selectedUser ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={handleBackToUsers} style={styles.backBtn}><FaArrowLeft /></button>
                        <span>User Insights: {selectedUser.username}</span>
                    </div>
                ) : (
                    'All Reviews (By User)'
                )}
            </h2>

            {selectedUser && (
                <div style={styles.chartsContainer}>
                    {/* Sentiment Chart */}
                    <div style={styles.chartCard}>
                        <h4 style={styles.chartTitle}><FaChartPie style={{ marginRight: '8px' }} /> Sentiment Overview</h4>
                        <div style={{ height: '200px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={userStats.sentiment}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={70}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {userStats.sentiment.map((entry, index) => (
                                            <Cell key={`cell - ${index} `} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Intent Chart */}
                    <div style={styles.chartCard}>
                        <h4 style={styles.chartTitle}><FaChartPie style={{ marginRight: '8px' }} /> Intent Distribution</h4>
                        <div style={{ height: '200px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={userStats.intent}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={70}
                                        dataKey="value"
                                    >
                                        {userStats.intent.map((entry, index) => (
                                            <Cell key={`cell - ${index} `} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Aspects Chart */}
                    <div style={styles.chartCard}>
                        <h4 style={styles.chartTitle}><FaChartBar style={{ marginRight: '8px' }} /> Top 5 Aspects</h4>
                        <div style={{ height: '200px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={userStats.aspects} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" width={80} style={{ fontSize: '0.8rem' }} />
                                    <Tooltip cursor={{ fill: 'transparent' }} />
                                    <Bar dataKey="value" fill="#8884d8" radius={[0, 4, 4, 0]}>
                                        {userStats.aspects.map((entry, index) => (
                                            <Cell key={`cell - ${index} `} fill={['#f472b6', '#c084fc', '#818cf8', '#60a5fa', '#34d399'][index % 5]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.tableCard}>
                <table style={styles.table}>
                    <thead>
                        {selectedUser ? (
                            // Reviews Table Header
                            <tr>
                                <th style={styles.th}>ID</th>
                                <th style={styles.th}>Date</th>
                                <th style={styles.th}>Product</th>
                                <th style={styles.th}>Actions</th>
                            </tr>
                        ) : (
                            // Users Table Header
                            <tr>
                                <th style={styles.th}>User</th>
                                <th style={styles.th}>Email</th>
                                <th style={styles.th}>Total Reviews</th>
                                <th style={styles.th}>Actions</th>
                            </tr>
                        )}
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="4" style={{ ...styles.td, textAlign: 'center' }}>Loading...</td></tr>
                        ) : selectedUser ? (
                            // Reviews List
                            displayedReviews.length === 0 ? (
                                <tr><td colSpan="4" style={{ ...styles.td, textAlign: 'center' }}>No reviews found for this user.</td></tr>
                            ) : (
                                displayedReviews.map((review) => (
                                    <tr
                                        key={review._id || Math.random()}
                                        style={{ ...styles.tr, cursor: 'pointer', ':hover': { backgroundColor: '#f8fafc' } }}
                                        onClick={() => setSelectedReview(review)}
                                    >
                                        <td style={styles.td}>#{review._id ? review._id.slice(-6) : 'N/A'}</td>
                                        <td style={styles.td}>
                                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'N/A'}
                                        </td>
                                        <td style={styles.td}>General</td>
                                        <td style={styles.td}>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button style={styles.iconBtn} onClick={(e) => { e.stopPropagation(); setSelectedReview(review); }} title="View Details">
                                                    <FaEye color="#3b82f6" />
                                                </button>
                                                <button style={styles.iconBtn} onClick={(e) => handleDelete(e, review._id)} title="Delete">
                                                    <FaTrash color="#ef4444" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )
                        ) : (
                            // User List
                            usersWithReviews.length === 0 ? (
                                <tr><td colSpan="4" style={{ ...styles.td, textAlign: 'center' }}>No reviews found.</td></tr>
                            ) : (
                                usersWithReviews.map((user) => (
                                    <tr
                                        key={user._id}
                                        style={{ ...styles.tr, cursor: 'pointer' }}
                                        onClick={() => handleUserClick(user)}
                                    >
                                        <td style={styles.td}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={styles.avatar}>{(user.username && user.username.charAt(0).toUpperCase()) || 'U'}</div>
                                                <span style={{ fontWeight: '600' }}>{user.username}</span>
                                            </div>
                                        </td>
                                        <td style={styles.td}>{user.email}</td>
                                        <td style={styles.td}>
                                            <span style={styles.badgeCount}>{user.reviewCount} Reviews</span>
                                        </td>
                                        <td style={styles.td}>
                                            <button style={styles.viewBtn}>View Reviews</button>
                                        </td>
                                    </tr>
                                ))
                            )
                        )}
                    </tbody>
                </table>
            </div>

            {/* Review Details Modal */}
            {selectedReview && (
                <div style={styles.modalOverlay} onClick={() => setSelectedReview(null)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={{ margin: 0, color: '#1e293b' }}>Review Details</h3>
                            <button onClick={() => setSelectedReview(null)} style={styles.closeBtn}><FaTimes /></button>
                        </div>

                        <div style={styles.modalBody}>
                            <div style={styles.detailRow}>
                                <span style={styles.label}>Review ID:</span>
                                <span style={styles.value}>#{selectedReview._id}</span>
                            </div>
                            <div style={styles.detailRow}>
                                <span style={styles.label}>User:</span>
                                <span style={styles.value}>
                                    {selectedReview.user ? `${selectedReview.user.username} (${selectedReview.user.email})` : 'Anonymous'}
                                </span>
                            </div>
                            <div style={styles.detailRow}>
                                <span style={styles.label}>Date:</span>
                                <span style={styles.value}>
                                    {selectedReview.createdAt ? new Date(selectedReview.createdAt).toLocaleString() : 'N/A'}
                                </span>
                            </div>

                            <hr style={styles.divider} />

                            <div style={styles.detailRow}>
                                <span style={styles.label}>Product:</span>
                                <span style={styles.value}>General</span>
                            </div>
                            <div style={styles.detailRow}>
                                <span style={styles.label}>Review:</span>
                                <p style={styles.reviewText}>{selectedReview.reviewText || 'No text'}</p>
                            </div>

                            <hr style={styles.divider} />

                            <div style={styles.detailRow}>
                                <span style={styles.label}>Sentiment:</span>
                                <span style={{
                                    ...styles.badge,
                                    backgroundColor: selectedReview.sentiment === 'Positive' ? '#dcfce7' : selectedReview.sentiment === 'Negative' ? '#fee2e2' : '#f3f4f6',
                                    color: selectedReview.sentiment === 'Positive' ? '#166534' : selectedReview.sentiment === 'Negative' ? '#991b1b' : '#374151'
                                }}>
                                    {selectedReview.sentiment || 'N/A'}
                                </span>
                            </div>

                            <div style={styles.detailRow}>
                                <span style={styles.label}>Aspects:</span>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '5px' }}>
                                    {Array.isArray(selectedReview.aspects) && selectedReview.aspects.length > 0 ? (
                                        selectedReview.aspects.map((aspect, i) => (
                                            <span key={i} style={styles.tag}>
                                                {typeof aspect === 'object' ? aspect.aspect : aspect}
                                            </span>
                                        ))
                                    ) : (
                                        <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>-</span>
                                    )}
                                </div>
                            </div>

                            <div style={styles.detailRow}>
                                <span style={styles.label}>Intent:</span>
                                <span style={styles.value}>{selectedReview.intent || '-'}</span>
                            </div>

                            {selectedReview.intent_reason && (
                                <div style={styles.detailRow}>
                                    <span style={styles.label}>Intent Reason:</span>
                                    <p style={styles.value}>{selectedReview.intent_reason}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    pageHeader: { marginBottom: '30px', color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.2)' },
    backBtn: { background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '1rem' },
    tableCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255,255,255,0.2)',
        overflowX: 'auto'
    },
    table: { width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' },
    th: { textAlign: 'left', color: '#64748b', fontSize: '0.85rem', fontWeight: '700', padding: '10px 20px', textTransform: 'uppercase', letterSpacing: '0.5px' },
    tr: { transition: 'background-color 0.2s', ':hover': { backgroundColor: '#f8fafc' } },
    td: { padding: '15px 20px', color: '#334155', fontSize: '0.95rem', fontWeight: '500', borderBottom: '1px solid #f1f5f9' },
    badge: { padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' },
    badgeCount: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700' },
    tag: { backgroundColor: '#e2e8f0', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', marginRight: '4px' },
    iconBtn: { padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' },
    viewBtn: { padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', cursor: 'pointer', fontSize: '0.85rem', color: '#475569', fontWeight: '600', transition: 'all 0.2s' },
    avatar: { width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white', fontSize: '0.8rem' },

    // Chart Styles
    chartsContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '30px' },
    chartCard: { backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid rgba(255,255,255,0.2)' },
    chartTitle: { margin: '0 0 15px 0', color: '#334155', fontSize: '1rem', fontWeight: '700', display: 'flex', alignItems: 'center' },

    // Modal Styles
    modalOverlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modalContent: { backgroundColor: 'white', borderRadius: '16px', width: '600px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '30px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#64748b' },
    modalBody: { display: 'flex', flexDirection: 'column', gap: '15px' },
    detailRow: { display: 'flex', flexDirection: 'column', gap: '5px' },
    label: { fontSize: '0.85rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' },
    value: { fontSize: '1rem', color: '#1e293b', lineHeight: '1.5' },
    reviewText: { fontSize: '1rem', color: '#334155', lineHeight: '1.6', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '5px' },
    divider: { border: 'none', borderTop: '1px solid #e2e8f0', margin: '15px 0' }
};

export default AdminReviews;
