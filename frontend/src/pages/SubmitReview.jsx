import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaRobot, FaCheckCircle, FaExclamationCircle, FaStar, FaBoxOpen, FaTruck, FaSmile, FaTags, FaHeadset } from 'react-icons/fa';
import { submitReview } from '../services/api';

const SubmitReview = () => {
    const [formData, setFormData] = useState({ reviewText: '' });
    const [status, setStatus] = useState(''); // 'idle', 'submitting', 'success', 'error'
    const [analysisResult, setAnalysisResult] = useState(null);
    const [isFocused, setIsFocused] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.reviewText.trim()) return;

        setStatus('submitting');
        setAnalysisResult(null);
        try {
            const response = await submitReview(formData);
            setTimeout(() => {
                setAnalysisResult(response.data);
                setStatus('success');
            }, 600); // Small delay for animation effect
        } catch (err) {
            console.error(err);
            setStatus('error');
        }
    };

    const getSentimentColor = (sentiment) => {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return '#10b981'; // Emerald
            case 'negative': return '#ef4444'; // Red
            case 'mixed': return '#f59e0b'; // Amber
            default: return '#64748b'; // Slate
        }
    };

    const getSentimentBg = (sentiment) => {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return 'rgba(16, 185, 129, 0.1)';
            case 'negative': return 'rgba(239, 68, 68, 0.1)';
            case 'mixed': return 'rgba(245, 158, 11, 0.1)';
            default: return 'rgba(100, 116, 139, 0.1)';
        }
    };

    const getSentimentIcon = (sentiment) => {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return <FaCheckCircle color="#10b981" />;
            case 'negative': return <FaExclamationCircle color="#ef4444" />;
            case 'mixed': return <FaStar color="#f59e0b" />;
            default: return <FaRobot color="#64748b" />;
        }
    };

    const getAspectIcon = (aspectKey) => {
        const map = {
            'quality': <FaBoxOpen />,
            'delivery': <FaTruck />,
            'size': <FaTags />,
            'price': <FaTags />,
            'comfort': <FaSmile />,
            'service': <FaHeadset />,
            'color': <FaStar /> // Using FaStar or maybe a paintbrush if we had one, FaStar is fine for now
        };
        return map[aspectKey?.toLowerCase()] || <FaCheckCircle />;
    };

    const getAspectLabel = (aspectKey) => {
        const map = {
            'quality': 'Dress / Product Quality',
            'delivery': 'Delivery / Shipping',
            'size': 'Size / Fit',
            'price': 'Price / Value',
            'comfort': 'Comfort',
            'service': 'Customer Service',
            'color': 'Color / Appearance'
        };
        return map[aspectKey?.toLowerCase()] || aspectKey;
    };

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1, y: 0,
            transition: { duration: 0.5, staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
    };

    return (
        <div style={styles.pageContainer}>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                style={styles.card}
            >
                <div style={styles.header}>
                    <motion.div
                        animate={{ rotate: status === 'submitting' ? 360 : 0 }}
                        transition={{ repeat: status === 'submitting' ? Infinity : 0, duration: 2, ease: "linear" }}
                        style={styles.iconWrapper}
                    >
                        <FaRobot size={32} color="#ffffff" />
                    </motion.div>
                    <h2 style={styles.heading}>AI Review Analyzer</h2>
                    <p style={styles.subtext}>Uncover hidden insights instantly. Type a review to detect Sentiment, Intent, and Aspects.</p>
                </div>

                <AnimatePresence>
                    {status === 'error' && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            style={styles.errorMessage}
                        >
                            <FaExclamationCircle /> An error occurred while analyzing the review. Please try again.
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputContainer}>
                        <motion.textarea
                            name="reviewText"
                            value={formData.reviewText}
                            onChange={handleChange}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            required
                            rows="4"
                            placeholder="e.g. The dress fits perfectly and the fabric feels very comfortable, but the delivery took too long."
                            style={{
                                ...styles.textarea,
                                borderColor: isFocused ? '#6366f1' : 'rgba(203, 213, 225, 0.5)',
                                boxShadow: isFocused ? '0 0 0 4px rgba(99, 102, 241, 0.1)' : 'none',
                            }}
                        />
                    </div>

                    <motion.button
                        type="submit"
                        style={styles.submitBtn}
                        disabled={status === 'submitting' || !formData.reviewText.trim()}
                        whileHover={{ scale: 1.02, boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)' }}
                        whileTap={{ scale: 0.98 }}
                    >
                        {status === 'submitting' ? (
                            <motion.span
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                style={styles.btnContent}
                            >
                                <FaRobot style={{ animation: 'spin 2s linear infinite' }} /> Analyzing...
                            </motion.span>
                        ) : (
                            <span style={styles.btnContent}>
                                <FaSearch /> Analyze Insights
                            </span>
                        )}
                    </motion.button>
                </form>
            </motion.div>

            <AnimatePresence>
                {analysisResult && status === 'success' && (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        style={styles.resultContainer}
                    >
                        <motion.div variants={itemVariants} style={styles.resultHeader}>
                            <h3 style={styles.resultTitle}>Analysis Results</h3>
                            <div style={styles.badge}>Powered by AI</div>
                        </motion.div>

                        <div style={styles.gridContainer}>
                            <motion.div variants={itemVariants} style={{ ...styles.resultCard, ...styles.highlightCard }}>
                                <div style={styles.sentimentScore}>
                                    <div style={{ ...styles.sentimentCircle, backgroundColor: getSentimentBg(analysisResult.sentiment) }}>
                                        {getSentimentIcon(analysisResult.sentiment)}
                                    </div>
                                    <div>
                                        <div style={styles.cardLabel}>Overall Sentiment</div>
                                        <div style={{ ...styles.sentimentText, color: getSentimentColor(analysisResult.sentiment) }}>
                                            {analysisResult.sentiment}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Detected Intent Section (replacing Original Review) */}
                            <motion.div variants={itemVariants} style={styles.resultCard}>
                                <div style={styles.intentSection}>
                                    <div style={styles.cardLabel}>Detected Intent</div>
                                    <div style={styles.intentTitle}>{analysisResult.intent}</div>
                                    {analysisResult.intent_reason && (
                                        <div style={styles.intentReason}>
                                            "{analysisResult.intent_reason}"
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </div>

                        {/* Aspect Breakdown */}
                        <motion.div variants={itemVariants} style={styles.resultCardFull}>
                            <div style={styles.cardLabel}>Aspect Breakdown</div>

                            {analysisResult.aspects && analysisResult.aspects.length > 0 ? (
                                <div style={styles.aspectList}>
                                    {analysisResult.aspects.map((item, index) => (
                                        <motion.div
                                            key={index}
                                            style={styles.aspectItem}
                                            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.9)' }}
                                        >
                                            <div style={styles.aspectIconBox}>
                                                {getAspectIcon(item.aspect)}
                                            </div>
                                            <div style={styles.aspectInfo}>
                                                <div style={styles.aspectName}>{getAspectLabel(item.aspect)}</div>
                                                <div style={styles.confidenceBar}>
                                                    <div style={styles.confidenceFill(item.confidence)}></div>
                                                </div>
                                                <div style={styles.confidenceText}>{item.confidence}% Confidence</div>
                                            </div>
                                            <div style={{ ...styles.aspectSentiment, color: getSentimentColor(item.sentiment), backgroundColor: getSentimentBg(item.sentiment) }}>
                                                {item.sentiment}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div style={styles.noAspects}>
                                    <FaRobot size={24} style={{ opacity: 0.5, marginBottom: '10px' }} />
                                    No specific aspects detected in this review.
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const styles = {
    pageContainer: {
        padding: '40px 20px',
        width: '100%',
        maxWidth: '900px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: "'Inter', sans-serif"
    },
    card: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '40px',
        boxShadow: '0 20px 40px -15px rgba(0,0,0,0.05), 0 0 0 1px rgba(255,255,255,0.5) inset',
        marginBottom: '40px',
        border: '1px solid rgba(226, 232, 240, 0.8)'
    },
    header: {
        textAlign: 'center',
        marginBottom: '35px'
    },
    iconWrapper: {
        width: '64px',
        height: '64px',
        borderRadius: '20px',
        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 20px auto',
        boxShadow: '0 10px 20px -5px rgba(99, 102, 241, 0.4)'
    },
    heading: {
        fontSize: '2rem',
        fontWeight: '800',
        color: '#0f172a',
        letterSpacing: '-0.025em',
        marginBottom: '10px'
    },
    subtext: {
        color: '#64748b',
        fontSize: '1.05rem',
        maxWidth: '500px',
        margin: '0 auto',
        lineHeight: '1.5'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    inputContainer: {
        position: 'relative'
    },
    textarea: {
        width: '100%',
        padding: '20px',
        borderRadius: '16px',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        color: '#1e293b',
        fontSize: '1.1rem',
        resize: 'vertical',
        minHeight: '130px',
        outline: 'none',
        lineHeight: '1.6',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        border: '2px solid rgba(226, 232, 240, 0.8)',
    },
    submitBtn: {
        width: '100%',
        padding: '16px 24px',
        fontSize: '1.1rem',
        fontWeight: '700',
        borderRadius: '14px',
        cursor: 'pointer',
        border: 'none',
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: 'white',
        boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)',
        transition: 'all 0.2s ease',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },
    btnContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
    },
    errorMessage: {
        backgroundColor: '#fef2f2',
        color: '#ef4444',
        padding: '12px 20px',
        borderRadius: '12px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontWeight: '500',
        border: '1px solid #fecaca'
    },
    resultContainer: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    resultHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px',
        padding: '0 10px'
    },
    resultTitle: {
        fontSize: '1.5rem',
        fontWeight: '800',
        color: '#0f172a'
    },
    badge: {
        backgroundColor: '#e0e7ff',
        color: '#4f46e5',
        padding: '6px 12px',
        borderRadius: '20px',
        fontSize: '0.85rem',
        fontWeight: '700',
        letterSpacing: '0.5px',
        textTransform: 'uppercase'
    },
    gridContainer: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        '@media (max-width: 768px)': {
            gridTemplateColumns: '1fr'
        }
    },
    resultCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '30px',
        border: '1px solid rgba(255,255,255,0.6)',
        boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)'
    },
    resultCardFull: {
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '30px',
        border: '1px solid rgba(255,255,255,0.6)',
        boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)',
        width: '100%'
    },
    highlightCard: {
        background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.9) 100%)',
    },
    cardLabel: {
        fontSize: '0.85rem',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        color: '#64748b',
        fontWeight: '700',
        marginBottom: '15px'
    },
    sentimentScore: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
    },
    sentimentCircle: {
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.8rem'
    },
    sentimentText: {
        fontSize: '1.8rem',
        fontWeight: '800',
        textTransform: 'capitalize'
    },
    divider: {
        height: '1px',
        backgroundColor: 'rgba(203, 213, 225, 0.5)',
        margin: '25px 0'
    },
    intentSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '5px'
    },
    intentTitle: {
        fontSize: '1.3rem',
        fontWeight: '700',
        color: '#1e293b'
    },
    intentReason: {
        fontSize: '0.95rem',
        color: '#475569',
        fontStyle: 'italic',
        lineHeight: '1.5',
        marginTop: '5px',
        backgroundColor: 'rgba(241, 245, 249, 0.8)',
        padding: '12px',
        borderRadius: '8px',
        borderLeft: '3px solid #6366f1'
    },
    reviewQuote: {
        fontSize: '1.1rem',
        lineHeight: '1.7',
        color: '#334155',
        fontStyle: 'italic',
        position: 'relative',
        padding: '10px 0'
    },
    aspectList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    aspectItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        padding: '15px 20px',
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        borderRadius: '16px',
        border: '1px solid rgba(226, 232, 240, 0.6)',
        transition: 'all 0.2s'
    },
    aspectIconBox: {
        width: '45px',
        height: '45px',
        borderRadius: '12px',
        backgroundColor: '#f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#64748b',
        fontSize: '1.2rem'
    },
    aspectInfo: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
    },
    aspectName: {
        fontWeight: '700',
        color: '#1e293b',
        fontSize: '1.05rem'
    },
    confidenceBar: {
        width: '100%',
        height: '6px',
        backgroundColor: '#e2e8f0',
        borderRadius: '10px',
        overflow: 'hidden'
    },
    confidenceFill: (val) => ({
        width: `${val}%`,
        height: '100%',
        backgroundColor: '#6366f1',
        borderRadius: '10px'
    }),
    confidenceText: {
        fontSize: '0.75rem',
        color: '#94a3b8',
        fontWeight: '600'
    },
    aspectSentiment: {
        padding: '8px 16px',
        borderRadius: '20px',
        fontWeight: '700',
        fontSize: '0.9rem',
        textTransform: 'capitalize'
    },
    noAspects: {
        padding: '40px',
        textAlign: 'center',
        color: '#64748b',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: 'rgba(248, 250, 252, 0.5)',
        borderRadius: '16px',
        border: '1px dashed #cbd5e1'
    }
};

export default SubmitReview;
