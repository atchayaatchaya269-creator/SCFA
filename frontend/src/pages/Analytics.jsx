import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FaChartPie, FaChartBar, FaSyncAlt, FaFileWord } from 'react-icons/fa';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { getAnalytics } from '../services/api';
import { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType } from 'docx';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

const Analytics = () => {
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [stats, setStats] = useState({ sentiment: [], intent: [], aspects: [] });

    // Refs for charts to capture images
    const sentimentRef = useRef(null);
    const intentRef = useRef(null);
    const aspectsRef = useRef(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const analyticsRes = await getAnalytics();
            processStats(analyticsRes.data);
        } catch (err) {
            console.error('Error fetching analytics data:', err);
        } finally {
            setLoading(false);
        }
    };

    const processStats = (data) => {
        if (!data) return;

        // Sentiment
        const sentimentData = [
            { name: 'Positive', value: data.sentimentOverview?.positive || 0, color: '#4ade80' },
            { name: 'Neutral', value: data.sentimentOverview?.neutral || 0, color: '#94a3b8' },
            { name: 'Negative', value: data.sentimentOverview?.negative || 0, color: '#f87171' },
        ].filter(d => d.value > 0);

        // Intent
        const intentData = Object.keys(data.intentDistribution || {}).map((key, index) => ({
            name: key.charAt(0).toUpperCase() + key.slice(1), // Capitalize
            value: data.intentDistribution[key],
            color: ['#818cf8', '#60a5fa', '#34d399', '#f472b6'][index % 4]
        })).filter(d => d.value > 0);

        // Aspects (limit to top 5)
        const aspectData = (data.topAspects || []).slice(0, 5).map(item => ({
            name: item.aspect,
            value: item.count,
            sentimentCounts: item.sentimentCounts
        }));

        setStats({ sentiment: sentimentData, intent: intentData, aspects: aspectData });
    };

    const exportToWord = async () => {
        setExporting(true);
        try {
            const docChildren = [
                new Paragraph({
                    text: "Feedback Analytics Report",
                    heading: HeadingLevel.HEADING_1,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 },
                }),
                new Paragraph({
                    children: [
                        new TextRun({
                            text: `Generated on: ${new Date().toLocaleString()}`,
                            italics: true,
                        }),
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 800 },
                }),
            ];

            const addChartToDoc = async (ref, title) => {
                if (ref.current) {
                    const canvas = await html2canvas(ref.current, { scale: 2, useCORS: true });
                    const imgData = canvas.toDataURL('image/png');

                    docChildren.push(
                        new Paragraph({
                            text: title,
                            heading: HeadingLevel.HEADING_2,
                            spacing: { before: 400, after: 200 },
                        })
                    );

                    docChildren.push(
                        new Paragraph({
                            children: [
                                new ImageRun({
                                    data: imgData,
                                    transformation: {
                                        width: 500,
                                        height: (canvas.height / canvas.width) * 500, // maintain aspect ratio
                                    },
                                    type: "png"
                                }),
                            ],
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 400 },
                        })
                    );
                }
            };

            await addChartToDoc(sentimentRef, "Sentiment Overview");
            await addChartToDoc(intentRef, "Intent Distribution");
            await addChartToDoc(aspectsRef, `Top ${stats.aspects.length} Aspects`);

            const doc = new Document({
                sections: [{
                    properties: {},
                    children: docChildren,
                }],
            });

            const blob = await Packer.toBlob(doc);
            saveAs(blob, "Analytics_Report.docx");
        } catch (error) {
            console.error("Error generating Word document:", error);
            alert("Failed to export to Word. Please try again.");
        } finally {
            setExporting(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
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
        <div style={styles.content}>
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>Analytics Overview</h1>
                    <p style={styles.subtitle}>Visualize your feedback trends and insights.</p>
                </div>
                <div style={styles.headerActions}>
                    <button onClick={exportToWord} style={{ ...styles.actionBtn, backgroundColor: '#2563eb' }} disabled={exporting || loading}>
                        <FaFileWord style={{ marginRight: '8px' }} />
                        {exporting ? 'Exporting...' : 'Download Word'}
                    </button>
                    <button onClick={fetchData} style={styles.actionBtn} disabled={loading || exporting}>
                        <FaSyncAlt style={{ marginRight: '8px', animation: loading ? 'spin 1s linear infinite' : 'none' }} />
                        {loading ? 'Refreshing...' : 'Refresh Data'}
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>Loading analytics...</div>
            ) : (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={styles.chartsContainer}
                >
                    <motion.div variants={itemVariants} style={styles.chartCard}>
                        <h4 style={styles.chartTitle}><FaChartPie style={{ marginRight: '8px', color: '#6366f1' }} /> Sentiment Overview</h4>
                        <div style={{ height: '300px' }} ref={sentimentRef}>
                            {stats.sentiment.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={stats.sentiment} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                            {stats.sentiment.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={styles.noData}>No sentiment data available</div>
                            )}
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} style={styles.chartCard}>
                        <h4 style={styles.chartTitle}><FaChartPie style={{ marginRight: '8px', color: '#ec4899' }} /> Intent Distribution</h4>
                        <div style={{ height: '300px' }} ref={intentRef}>
                            {stats.intent.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={stats.intent} cx="50%" cy="50%" outerRadius={100} dataKey="value">
                                            {stats.intent.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={styles.noData}>No intent data available</div>
                            )}
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} style={{ ...styles.chartCard, gridColumn: '1 / -1' }}>
                        <h4 style={styles.chartTitle}><FaChartBar style={{ marginRight: '8px', color: '#10b981' }} /> Top {stats.aspects.length} Aspects</h4>
                        <div style={{ height: '350px' }} ref={aspectsRef}>
                            {stats.aspects.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.aspects} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.1)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const data = payload[0].payload;
                                                    return (
                                                        <div style={{ backgroundColor: 'white', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                                                            <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#1e293b' }}>{data.name}</p>
                                                            <p style={{ margin: '0 0 5px 0', color: '#64748b', fontSize: '14px' }}>Mentions: <b>{data.value}</b></p>
                                                            {data.sentimentCounts && (
                                                                <div style={{ display: 'flex', gap: '10px', fontSize: '12px', marginTop: '8px' }}>
                                                                    <div style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#4ade80' }}></div>
                                                                        Positive: <b>{data.sentimentCounts.positive || 0}</b>
                                                                    </div>
                                                                    <div style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f87171' }}></div>
                                                                        Negative: <b>{data.sentimentCounts.negative || 0}</b>
                                                                    </div>
                                                                    <div style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#94a3b8' }}></div>
                                                                        Neutral: <b>{data.sentimentCounts.neutral || 0}</b>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Bar dataKey="value" name="Mentions" radius={[6, 6, 0, 0]} maxBarSize={60}>
                                            {stats.aspects.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={['#818cf8', '#60a5fa', '#34d399', '#f472b6', '#c084fc'][index % 5]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={styles.noData}>No aspects data available</div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
            <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

const styles = {
    content: { padding: '30px', maxWidth: '100%', margin: '0' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '20px' },
    title: { fontSize: '2rem', fontWeight: '700', color: 'white', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    subtitle: { color: '#f1f5f9', marginTop: '5px', fontSize: '1.05rem' },
    headerActions: { display: 'flex', gap: '15px' },
    actionBtn: { backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.5)', padding: '10px 16px', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s', backdropFilter: 'blur(5px)' },
    chartsContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px', marginBottom: '30px' },
    chartCard: { backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)', borderRadius: '20px', padding: '24px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', border: '1px solid rgba(255,255,255,0.5)' },
    chartTitle: { margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.15rem', fontWeight: '700', display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '15px' },
    noData: { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontStyle: 'italic', backgroundColor: 'rgba(241, 245, 249, 0.5)', borderRadius: '12px' }
};

export default Analytics;
