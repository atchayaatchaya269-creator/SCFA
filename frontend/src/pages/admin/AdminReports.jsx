import React, { useState, useEffect } from 'react';
import { getReviews, getUsers } from '../../services/api';
import { FaDownload, FaFileCsv, FaChartLine, FaListAlt, FaBrain } from 'react-icons/fa';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';

const AdminReports = () => {
    const [reviews, setReviews] = useState([]); // Displayed reviews
    const [allReviews, setAllReviews] = useState([]); // All reviews cache
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [loading, setLoading] = useState(true);
    const [summaryData, setSummaryData] = useState(null);
    const [trendData, setTrendData] = useState([]);
    const [intentData, setIntentData] = useState([]);

    const COLORS = ['#10b981', '#f59e0b', '#ef4444']; // Positive, Neutral, Negative

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [reviewsRes, usersRes] = await Promise.all([getReviews(), getUsers()]);
            const reviewsData = reviewsRes.data.reviews || [];

            setAllReviews(reviewsData);
            setReviews(reviewsData); // Initially show all
            setUsers(usersRes.data || []);

            processReports(reviewsData);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch data", err);
            setLoading(false);
        }
    };

    const handleUserChange = (e) => {
        const userId = e.target.value;
        setSelectedUser(userId);

        const filtered = userId
            ? allReviews.filter(review => review.user && review.user._id === userId)
            : allReviews;

        setReviews(filtered);
        processReports(filtered);
    };

    const processReports = (data) => {
        // 1. Sentiment Summary
        const total = data.length;
        const sentimentCounts = data.reduce((acc, curr) => {
            acc[curr.sentiment] = (acc[curr.sentiment] || 0) + 1;
            return acc;
        }, {});

        const positive = sentimentCounts['Positive'] || 0;
        const neutral = sentimentCounts['Neutral'] || 0;
        const negative = sentimentCounts['Negative'] || 0;

        setSummaryData({
            total,
            positive,
            neutral,
            negative,
            positivePct: total ? Math.round((positive / total) * 100) : 0,
            neutralPct: total ? Math.round((neutral / total) * 100) : 0,
            negativePct: total ? Math.round((negative / total) * 100) : 0
        });

        // 2. Sentiment Trend (Last 7 Days)
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        const trend = last7Days.map(date => {
            const dayReviews = data.filter(r => new Date(r.createdAt).toISOString().split('T')[0] === date);
            const daySentiments = dayReviews.reduce((acc, curr) => {
                acc[curr.sentiment] = (acc[curr.sentiment] || 0) + 1;
                return acc;
            }, { Positive: 0, Neutral: 0, Negative: 0 });

            return {
                date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                Positive: daySentiments.Positive,
                Neutral: daySentiments.Neutral,
                Negative: daySentiments.Negative
            };
        });
        setTrendData(trend);

        // 3. Intent Analysis
        const intentCounts = data.reduce((acc, curr) => {
            const intent = curr.intent || 'Unknown';
            acc[intent] = (acc[intent] || 0) + 1;
            return acc;
        }, {});

        const intentReport = Object.keys(intentCounts).map(key => ({
            name: key,
            value: intentCounts[key]
        })).sort((a, b) => b.value - a.value);
        setIntentData(intentReport);
    };

    const downloadCSV = () => {
        const headers = ['User Name', 'Email', 'Review Text', 'Sentiment', 'Intent', 'Status', 'Date'];
        const rows = reviews.map(review => [
            review.user ? review.user.username : 'Anonymous',
            review.user ? review.user.email : 'N/A',
            `"${review.reviewText.replace(/"/g, '""')}"`,
            review.sentiment,
            review.intent,
            review.status,
            new Date(review.createdAt).toLocaleDateString()
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'scfa_reviews_report.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="admin-reports">
            <div style={styles.headerRow}>
                <h2 style={styles.pageHeader}>Reports Generation</h2>
                <div style={styles.headerActions}>
                    <select
                        value={selectedUser}
                        onChange={handleUserChange}
                        style={styles.userSelect}
                    >
                        <option value="">All Users</option>
                        {users.map(user => (
                            <option key={user._id} value={user._id}>
                                {user.username} ({user.email})
                            </option>
                        ))}
                    </select>
                    <button onClick={downloadCSV} style={styles.downloadBtn} disabled={loading || reviews.length === 0}>
                        <FaDownload /> Download CSV Report
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={styles.loading}>Loading reports...</div>
            ) : (
                <>
                    {/* 1. Sentiment Summary Report */}
                    <div style={styles.section}>
                        <h3 style={styles.sectionTitle}><FaListAlt style={{ marginRight: '10px' }} />Sentiment Summary Report</h3>
                        <div style={styles.card}>
                            <table style={styles.summaryTable}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Metric</th>
                                        <th style={styles.th}>Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr style={styles.tr}>
                                        <td style={styles.td}>Total Reviews</td>
                                        <td style={styles.tdValue}>{summaryData?.total}</td>
                                    </tr>
                                    <tr style={styles.tr}>
                                        <td style={styles.td}>Positive Reviews</td>
                                        <td style={{ ...styles.tdValue, color: '#166534' }}>{summaryData?.positive}</td>
                                    </tr>
                                    <tr style={styles.tr}>
                                        <td style={styles.td}>Neutral Reviews</td>
                                        <td style={{ ...styles.tdValue, color: '#ca8a04' }}>{summaryData?.neutral}</td>
                                    </tr>
                                    <tr style={styles.tr}>
                                        <td style={styles.td}>Negative Reviews</td>
                                        <td style={{ ...styles.tdValue, color: '#b91c1c' }}>{summaryData?.negative}</td>
                                    </tr>
                                    <tr style={styles.tr}>
                                        <td style={styles.td}>Positive Percentage</td>
                                        <td style={{ ...styles.tdValue, fontWeight: 'bold' }}>{summaryData?.positivePct}%</td>
                                    </tr>
                                    <tr style={styles.tr}>
                                        <td style={styles.td}>Negative Percentage</td>
                                        <td style={{ ...styles.tdValue, fontWeight: 'bold' }}>{summaryData?.negativePct}%</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* 2. Sentiment Trend Report */}
                    <div style={styles.section}>
                        <h3 style={styles.sectionTitle}><FaChartLine style={{ marginRight: '10px' }} />Sentiment Trend Report (Last 7 Days)</h3>
                        <div style={styles.card}>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={trendData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="Positive" stroke="#10b981" strokeWidth={2} />
                                        <Line type="monotone" dataKey="Neutral" stroke="#f59e0b" strokeWidth={2} />
                                        <Line type="monotone" dataKey="Negative" stroke="#ef4444" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                            <div style={styles.tableRef}>
                                <table style={{ ...styles.table, marginTop: '20px' }}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>Date</th>
                                            <th style={styles.th}>Positive</th>
                                            <th style={styles.th}>Negative</th>
                                            <th style={styles.th}>Neutral</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {trendData.map((day, idx) => (
                                            <tr key={idx} style={styles.tr}>
                                                <td style={styles.td}>{day.date}</td>
                                                <td style={{ ...styles.td, color: '#166534' }}>{day.Positive}</td>
                                                <td style={{ ...styles.td, color: '#b91c1c' }}>{day.Negative}</td>
                                                <td style={{ ...styles.td, color: '#ca8a04' }}>{day.Neutral}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* 3. Intent Analysis Report */}
                    <div style={styles.section}>
                        <h3 style={styles.sectionTitle}><FaBrain style={{ marginRight: '10px' }} />Intent Analysis Report</h3>
                        <div style={styles.reportsGrid}>
                            <div style={styles.card}>
                                <h4 style={styles.subTitle}>Intent Distribution</h4>
                                <div style={{ height: '250px' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={intentData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={80}
                                                fill="#8884d8"
                                                label
                                            >
                                                {intentData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                            <div style={styles.card}>
                                <h4 style={styles.subTitle}>Intent Counts</h4>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>Intent</th>
                                            <th style={styles.th}>Count</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {intentData.map((item, idx) => (
                                            <tr key={idx} style={styles.tr}>
                                                <td style={styles.td}>{item.name}</td>
                                                <td style={styles.tdValue}>{item.value}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

const styles = {
    headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '20px' },
    pageHeader: { margin: 0, color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.2)' },
    headerActions: { display: 'flex', gap: '15px', alignItems: 'center' },
    userSelect: { padding: '10px 15px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.9)', color: '#334155', fontSize: '0.95rem', outline: 'none', cursor: 'pointer', minWidth: '200px' },
    downloadBtn: { padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#10b981', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '0.95rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
    loading: { textAlign: 'center', padding: '40px', color: 'white', fontSize: '1.2rem' },
    section: { marginBottom: '40px' },
    sectionTitle: { display: 'flex', alignItems: 'center', color: 'white', fontSize: '1.35rem', marginBottom: '15px', borderBottom: '2px solid rgba(255,255,255,0.2)', paddingBottom: '10px', textShadow: '0 1px 2px rgba(0,0,0,0.2)' },
    subTitle: { margin: '0 0 15px 0', color: '#334155', fontWeight: '700' },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '25px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255,255,255,0.2)'
    },
    summaryTable: { width: '100%', maxWidth: '600px', margin: '0 auto', borderCollapse: 'collapse' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { textAlign: 'left', color: '#64748b', fontSize: '0.9rem', fontWeight: '700', padding: '12px 15px', borderBottom: '2px solid #e2e8f0', backgroundColor: 'rgba(248, 250, 252, 0.5)' },
    tr: { borderBottom: '1px solid #f1f5f9' },
    td: { padding: '12px 15px', color: '#334155', fontSize: '0.95rem' },
    tdValue: { padding: '12px 15px', color: '#1e293b', fontSize: '1rem', fontWeight: '600' },
    reportsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' },
    tableRef: { overflowX: 'auto' }
};

export default AdminReports;
