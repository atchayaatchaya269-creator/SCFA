import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaHome,
    FaComments,
    FaChartPie,
    FaUsers,
    FaTags,
    FaHeart,
    FaBrain,
    FaFileAlt,
    FaCog,
    FaSignOutAlt,
    FaRobot,
    FaBars
} from 'react-icons/fa';

const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [aiInsight, setAiInsight] = useState("AI is analyzing system performance...");

    // Mock AI Ticker for Header (Global)
    React.useEffect(() => {
        const insights = [
            "AI Insight: System load is normal.",
            "AI Alert: New user registration spike detected.",
            "AI Tip: Check the 'Sentiments' tab for detailed breakdown.",
            "AI Highlight: Positive feedback increased by 5%."
        ];
        const interval = setInterval(() => {
            setAiInsight(insights[Math.floor(Math.random() * insights.length)]);
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/admin/login');
    };

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    return (
        <div className="admin-layout" style={styles.container}>
            {/* Hero Background & Overlay */}
            <div style={styles.heroBackground}></div>
            <div style={styles.heroOverlay}></div>

            {/* Sidebar */}
            <motion.aside
                initial={{ width: sidebarOpen ? '250px' : '70px' }}
                animate={{ width: sidebarOpen ? '250px' : '70px' }}
                transition={{ duration: 0.3, type: 'spring', stiffness: 100 }}
                style={styles.sidebar}
            >
                <div style={styles.sidebarHeader}>
                    <AnimatePresence mode="wait">
                        {sidebarOpen ? (
                            <motion.h2
                                key="full"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                style={styles.brand}
                            >
                                SCFA Admin
                            </motion.h2>
                        ) : (
                            <motion.h2
                                key="short"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                style={styles.brand}
                            >
                                SA
                            </motion.h2>
                        )}
                    </AnimatePresence>
                </div>

                <nav style={styles.nav}>
                    <SidebarItem to="/admin/dashboard" icon={<FaHome />} label="Dashboard" active={location.pathname === '/admin/dashboard'} isOpen={sidebarOpen} />
                    <SidebarItem to="/admin/reviews" icon={<FaComments />} label="Reviews" active={location.pathname === '/admin/reviews'} isOpen={sidebarOpen} />
                    <SidebarItem to="/admin/users" icon={<FaUsers />} label="Users" active={location.pathname === '/admin/users'} isOpen={sidebarOpen} />
                    <SidebarItem to="/admin/reports" icon={<FaFileAlt />} label="Reports" active={location.pathname === '/admin/reports'} isOpen={sidebarOpen} />
                    <SidebarItem to="/admin/settings" icon={<FaCog />} label="Settings" active={location.pathname === '/admin/settings'} isOpen={sidebarOpen} />
                </nav>

                <div style={styles.logoutWrapper}>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleLogout}
                        style={styles.logoutBtn}
                    >
                        <FaSignOutAlt />
                        {sidebarOpen && <span style={{ marginLeft: '10px' }}>Logout</span>}
                    </motion.button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main style={styles.mainContent}>
                {/* Header */}
                <header style={styles.header}>
                    <div style={styles.headerLeft}>
                        <button onClick={toggleSidebar} style={styles.toggleBtn}>
                            <FaBars />
                        </button>
                        <h1 style={styles.pageTitle}>ADMIN PORTAL</h1>
                    </div>
                    <div style={styles.headerRight}>
                        <div style={styles.aiTicker}>
                            <FaRobot style={{ marginRight: '8px', color: '#8b5cf6' }} />
                            <span style={styles.tickerText}>{aiInsight}</span>
                        </div>
                        <div style={styles.userInfo}>
                            <span style={{ color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>System Admin</span>
                            <div style={styles.avatar}>A</div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div style={styles.content}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

const SidebarItem = ({ to, icon, label, active, isOpen }) => (
    <Link to={to} style={{ textDecoration: 'none' }}>
        <div style={{
            ...styles.sidebarItem,
            borderLeft: active ? '4px solid #fff' : '4px solid transparent',
            backgroundColor: active ? 'rgba(255,255,255,0.2)' : 'transparent',
            color: active ? '#fff' : 'rgba(255,255,255,0.8)'
        }}>
            <span style={{ fontSize: '1.2rem', display: 'flex', color: 'inherit' }}>{icon}</span>
            {isOpen && <span style={{ marginLeft: '15px', fontWeight: active ? '600' : '500', color: 'inherit' }}>{label}</span>}
        </div>
    </Link>
);

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Inter', sans-serif"
    },
    heroBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: "url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80') center/cover no-repeat",
        zIndex: -2
    },
    heroOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.9) 0%, rgba(59, 130, 246, 0.9) 100%)',
        zIndex: -1
    },
    sidebar: {
        background: 'rgba(255, 255, 255, 0.1)', // Glassmorphism
        backdropFilter: 'blur(10px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        position: 'sticky',
        top: 0,
        height: '100vh',
        zIndex: 10,
        boxShadow: '4px 0 10px rgba(0,0,0,0.1)'
    },
    sidebarHeader: {
        height: '70px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
    },
    brand: {
        color: 'white',
        fontSize: '1.25rem',
        fontWeight: 'bold',
        margin: 0,
        textShadow: '0 2px 4px rgba(0,0,0,0.2)'
    },
    nav: {
        padding: '20px 0',
        flex: 1
    },
    sidebarItem: {
        display: 'flex',
        alignItems: 'center',
        padding: '12px 20px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        marginBottom: '4px',
        color: 'rgba(255,255,255,0.8)'
    },
    logoutWrapper: {
        padding: '20px',
        borderTop: '1px solid rgba(255,255,255,0.1)'
    },
    logoutBtn: {
        background: 'none',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        color: '#fca5a5',
        cursor: 'pointer',
        fontSize: '1rem',
        padding: '10px'
    },
    mainContent: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative' // To stack above background
    },
    header: {
        height: '70px',
        backgroundColor: 'rgba(255, 255, 255, 0.1)', // Glass header
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 30px',
        position: 'sticky',
        top: 0,
        zIndex: 5
    },
    headerLeft: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
    },
    toggleBtn: {
        background: 'transparent',
        border: 'none',
        color: 'white',
        fontSize: '1.2rem',
        cursor: 'pointer'
    },
    pageTitle: {
        fontSize: '1.1rem',
        fontWeight: '700',
        color: 'white',
        margin: 0,
        letterSpacing: '0.5px',
        textShadow: '0 1px 2px rgba(0,0,0,0.2)'
    },
    headerRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
    },
    aiTicker: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        padding: '6px 12px',
        borderRadius: '20px',
        display: 'flex',
        alignItems: 'center',
        fontSize: '0.85rem',
        maxWidth: '400px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        border: '1px solid rgba(255,255,255,0.2)'
    },
    tickerText: {
        color: '#fff',
        fontWeight: '500'
    },
    userInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '0.9rem',
        fontWeight: '500',
        color: 'white'
    },
    avatar: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        backgroundColor: 'rgba(255,255,255,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 'bold',
        border: '1px solid rgba(255,255,255,0.3)'
    },
    content: {
        padding: '30px',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
    }
};

export default AdminLayout;
