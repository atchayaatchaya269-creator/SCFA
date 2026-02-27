import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaFileExcel, FaSearch, FaFilter, FaTrash } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import { getReviews, deleteReview } from '../services/api';

const History = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [filterSentiment, setFilterSentiment] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const reviewsRes = await getReviews();
            setReviews(reviewsRes.data.reviews || []);
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredReviews = reviews.filter(review => {
        const matchesSearch = review.reviewText.toLowerCase().includes(searchTerm.toLowerCase());
        const reviewDate = new Date(review.createdAt).toISOString().split('T')[0];
        const matchesDate = filterDate ? reviewDate === filterDate : true;
        const matchesSentiment = filterSentiment ? review.sentiment === filterSentiment : true;
        return matchesSearch && matchesDate && matchesSentiment;
    });

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this review?")) {
            try {
                await deleteReview(id);
                const updatedReviews = reviews.filter(r => r._id !== id);
                setReviews(updatedReviews);
            } catch (err) {
                console.error("Failed to delete review", err);
                alert("Failed to delete review");
            }
        }
    };

    const handleDownload = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredReviews.map(review => ({
            'Review Text': review.reviewText,
            'Sentiment': review.sentiment,
            'Intent': review.intent,
            'Aspects': review.aspects ? review.aspects.map(a => `${getAspectLabel(a.aspect)} (${a.sentiment})`).join(', ') : 'N/A',
            'Status': review.status,
            'Date': new Date(review.createdAt).toLocaleDateString()
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "My Reviews");
        XLSX.writeFile(workbook, "My_SCFA_Reviews.xlsx");
    };

    const getAspectLabel = (aspectKey) => {
        const map = { 'quality': 'Quality', 'delivery': 'Delivery', 'size': 'Size', 'price': 'Price', 'comfort': 'Comfort', 'service': 'Service' };
        return map[aspectKey?.toLowerCase()] || aspectKey;
    };

    const getSentimentColor = (sentiment) => {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return '#dcfce7';
            case 'negative': return '#fee2e2';
            case 'mixed': return '#fef3c7';
            default: return '#f1f5f9';
        }
    };

    const getSentimentTextColor = (sentiment) => {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return '#166534';
            case 'negative': return '#991b1b';
            case 'mixed': return '#92400e';
            default: return '#475569';
        }
    };

    return (
        <div style={styles.content}>
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>My History</h1>
                    <p style={styles.subtitle}>View and manage your past feedback.</p>
                </div>
                <button onClick={handleDownload} style={styles.exportBtn}>
                    <FaFileExcel style={{ marginRight: '8px' }} /> Export to Excel
                </button>
            </div>

            {/* Charts Section Removed */}

            <div style={styles.controlsContainer}>
                <div style={styles.searchWrapper}>
                    <FaSearch style={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search your reviews..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={styles.searchInput}
                    />
                </div>
                <div style={styles.filtersWrapper}>
                    <div style={styles.filterItem}>
                        <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} style={styles.filterInput} />
                    </div>
                    <div style={styles.filterItem}>
                        <select value={filterSentiment} onChange={(e) => setFilterSentiment(e.target.value)} style={styles.filterSelect}>
                            <option value="">All Sentiments</option>
                            <option value="Positive">Positive</option>
                            <option value="Neutral">Neutral</option>
                            <option value="Negative">Negative</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Loading history...</div>
            ) : filteredReviews.length === 0 ? (
                <div style={styles.emptyState}>
                    <p>No reviews found matching your criteria.</p>
                    {(searchTerm || filterDate || filterSentiment) && (
                        <button onClick={() => { setSearchTerm(''); setFilterDate(''); setFilterSentiment(''); }} style={{ marginTop: '10px', background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', textDecoration: 'underline' }}>Clear Filters</button>
                    )}
                </div>
            ) : (
                <div style={styles.grid}>
                    {filteredReviews.map((review) => (
                        <motion.div key={review._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={styles.card}>
                            <div style={styles.cardHeader}>
                                <span style={{ ...styles.badge, backgroundColor: review.sentiment === 'Positive' ? '#dcfce7' : review.sentiment === 'Negative' ? '#fee2e2' : '#f1f5f9', color: review.sentiment === 'Positive' ? '#166534' : review.sentiment === 'Negative' ? '#b91c1c' : '#475569' }}>
                                    {review.sentiment}
                                </span>
                                <span style={styles.date}>{new Date(review.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p style={styles.reviewText}>{review.reviewText}</p>
                            {review.aspects && review.aspects.length > 0 && (
                                <div style={styles.aspectsContainer}>
                                    {review.aspects.map((aspect, idx) => (
                                        <span key={idx} style={{ ...styles.aspectBadge, backgroundColor: getSentimentColor(aspect.sentiment), color: getSentimentTextColor(aspect.sentiment) }}>
                                            {getAspectLabel(aspect.aspect)}
                                        </span>
                                    ))}
                                </div>
                            )}
                            <div style={styles.cardFooter}>
                                <span style={styles.intentLabel}>Intent: {review.intent || 'N/A'}</span>
                                <span style={{ ...styles.statusDot, backgroundColor: review.status === 'Resolved' ? '#10b981' : '#f59e0b' }}></span>
                                <span style={styles.statusText}>{review.status}</span>
                                <button onClick={() => handleDelete(review._id)} style={styles.deleteBtn} title="Delete Review"><FaTrash /></button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

const styles = {
    content: { padding: '30px', maxWidth: '100%', margin: '0' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '20px' },
    title: { fontSize: '2rem', fontWeight: '700', color: 'white', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    subtitle: { color: '#f1f5f9', marginTop: '5px' },
    exportBtn: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'background 0.2s' },
    controlsContainer: { display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' },
    searchWrapper: { position: 'relative', flex: '1 1 300px' },
    searchIcon: { position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' },
    searchInput: { width: '100%', padding: '15px 15px 15px 45px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.5)', fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s', backgroundColor: 'rgba(255,255,255,0.9)' },
    filtersWrapper: { display: 'flex', flexWrap: 'wrap', gap: '15px', flex: '1 1 auto' },
    filterItem: { flex: '1 1 150px' },
    filterInput: { width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.5)', fontSize: '1rem', outline: 'none', backgroundColor: 'rgba(255,255,255,0.9)', color: '#64748b' },
    filterSelect: { width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.5)', fontSize: '1rem', outline: 'none', backgroundColor: 'rgba(255,255,255,0.9)', color: '#64748b', cursor: 'pointer' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
    card: { backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', border: '1px solid rgba(255, 255, 255, 0.5)' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' },
    badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' },
    date: { fontSize: '0.85rem', color: '#64748b' },
    reviewText: { color: '#334155', lineHeight: '1.6', marginBottom: '15px', flex: 1 },
    aspectsContainer: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '15px' },
    aspectBadge: { padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600', textTransform: 'capitalize' },
    cardFooter: { display: 'flex', alignItems: 'center', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '15px', fontSize: '0.9rem' },
    intentLabel: { color: '#64748b', marginRight: 'auto', fontWeight: '500' },
    statusDot: { width: '8px', height: '8px', borderRadius: '50%', marginRight: '6px' },
    statusText: { color: '#475569', fontWeight: '500' },
    emptyState: { textAlign: 'center', padding: '60px', backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', borderRadius: '12px', color: '#64748b', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' },
    deleteBtn: { marginLeft: 'auto', backgroundColor: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '5px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.2s' }
};

export default History;
