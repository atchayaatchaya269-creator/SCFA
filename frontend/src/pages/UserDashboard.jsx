import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaHome,
    FaPaperPlane,
    FaHistory,
    FaChartLine,
    FaUser,
    FaCog,
    FaSignOutAlt,
    FaBars
} from 'react-icons/fa';

import { getUser } from '../services/api';

const UserDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [user, setUser] = useState(null);

    // Get basic info from localStorage first for immediate render
    const username = localStorage.getItem('username') || 'User';
    const userId = localStorage.getItem('userId');
    const initial = username.charAt(0).toUpperCase();

    React.useEffect(() => {
        if (userId) {
            fetchUserData();
        }
    }, [userId]);

    const fetchUserData = async () => {
        try {
            const res = await getUser(userId);
            setUser(res.data);
        } catch (err) {
            console.error("Failed to fetch user data", err);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login', { replace: true });
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    // Helper to determine if link is active
    const isActive = (path) => {
        if (path === '/dashboard' && location.pathname === '/dashboard') return true;
        if (path !== '/dashboard' && location.pathname.startsWith(path)) return true;
        return false;
    };


    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const currentStyles = React.useMemo(() => ({
        container: {
            ...styles.container,
            background: isDark ? '#0f172a' : `linear-gradient(135deg, rgba(20, 184, 166, 0.9) 0%, rgba(59, 130, 246, 0.9) 100%), url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80') center/cover no-repeat fixed`,
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        sidebar: {
            ...styles.sidebar,
            background: isDark ? '#1e293b' : 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderRight: isDark ? '1px solid #334155' : '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '4px 0 24px rgba(0,0,0,0.1)'
        },
        sidebarHeader: {
            ...styles.sidebarHeader,
            borderBottom: isDark ? '1px solid #334155' : '1px solid rgba(255,255,255,0.1)'
        },
        topBar: {
            ...styles.topBar,
            backgroundColor: isDark ? '#1e293b' : 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(10px)',
            color: isDark ? '#f1f5f9' : '#1e293b',
            borderBottom: isDark ? '1px solid #334155' : '1px solid rgba(255, 255, 255, 0.3)'
        },
        toggleBtn: {
            ...styles.toggleBtn,
            color: isDark ? '#94a3b8' : '#1e293b'
        },
        greeting: {
            ...styles.greeting,
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        userMenu: {
            ...styles.userMenu,
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        avatar: {
            ...styles.avatar,
            backgroundColor: isDark ? '#334155' : '#e2e8f0',
            color: isDark ? '#e2e8f0' : '#64748b',
            overflow: 'hidden', // Ensure image stays in circle
            border: isDark ? '2px solid #475569' : '2px solid white'
        }
    }), [isDark]);

    const profilePhotoUrl = user?.profilePhoto ? `http://localhost:5000/${user.profilePhoto}` : null;

    return (
        <div className="dashboard-container" style={currentStyles.container}>
            {/* Sidebar */}
            <motion.aside
                initial={{ width: isSidebarOpen ? '260px' : '80px' }}
                animate={{ width: isSidebarOpen ? '260px' : '80px' }}
                transition={{ duration: 0.3, type: 'spring', stiffness: 100 }}
                style={currentStyles.sidebar}
            >
                <div style={currentStyles.sidebarHeader}>
                    <AnimatePresence mode="wait">
                        {isSidebarOpen ? (
                            <motion.h2
                                key="full"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                style={styles.brand}
                            >
                                SCFA User
                            </motion.h2>
                        ) : (
                            <motion.h2
                                key="short"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                style={styles.brand}
                            >
                                SCFA
                            </motion.h2>
                        )}
                    </AnimatePresence>
                </div>

                <nav style={styles.nav}>
                    <NavItem
                        icon={<FaHome />}
                        label="Dashboard"
                        to="/dashboard"
                        isOpen={isSidebarOpen}
                        active={isActive('/dashboard')}
                        isDark={isDark}
                    />
                    <NavItem
                        icon={<FaPaperPlane />}
                        label="Submit Feedback"
                        to="/dashboard/submit-review"
                        isOpen={isSidebarOpen}
                        active={isActive('/dashboard/submit-review')}
                        isDark={isDark}
                    />
                    <NavItem icon={<FaHistory />} label="My History" to="/dashboard/history" isOpen={isSidebarOpen} active={isActive('/dashboard/history')} isDark={isDark} />
                    <NavItem icon={<FaChartLine />} label="Analytics" to="/dashboard/analytics" isOpen={isSidebarOpen} active={isActive('/dashboard/analytics')} isDark={isDark} />

                    <div style={styles.divider}></div>
                    <NavItem icon={<FaUser />} label="Profile" to="/dashboard/profile" isOpen={isSidebarOpen} active={isActive('/dashboard/profile')} isDark={isDark} />
                    <NavItem icon={<FaCog />} label="Settings" to="/dashboard/settings" isOpen={isSidebarOpen} active={isActive('/dashboard/settings')} isDark={isDark} />
                </nav>

                <div style={styles.logoutWrapper}>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleLogout}
                        style={styles.logoutBtn}
                    >
                        <FaSignOutAlt />
                        {isSidebarOpen && <span style={{ marginLeft: '10px' }}>Logout</span>}
                    </motion.button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main style={styles.mainContent}>
                <header style={currentStyles.topBar}>
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={toggleSidebar}
                        style={currentStyles.toggleBtn}
                    >
                        <FaBars />
                    </motion.button>
                    <div style={currentStyles.userMenu}>
                        <span style={currentStyles.greeting}>Welcome back, {user?.fullName || user?.username || username}</span>
                        <div style={currentStyles.avatar}>
                            {profilePhotoUrl ? (
                                <img
                                    src={profilePhotoUrl}
                                    alt="Profile"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            ) : (
                                initial
                            )}
                        </div>
                    </div>
                </header>

                {/* Render the nested route content here */}
                <Outlet />

            </main>
        </div>
    );
};

// Helper Components
const NavItem = ({ icon, label, to, isOpen, active, isDark }) => (
    <Link
        to={to}
        style={{
            ...styles.navItem,
            justifyContent: isOpen ? 'flex-start' : 'center',
            backgroundColor: active ? (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255, 255, 255, 0.1)') : 'transparent',
            borderLeft: active ? '4px solid #fff' : '4px solid transparent', // Active indicator
            color: active ? '#fff' : (isDark ? '#94a3b8' : 'rgba(255,255,255,0.8)')
        }}
    >
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
        {isOpen && <span style={styles.navLabel}>{label}</span>}
    </Link>
);

// Styles removed as they are largely the same, but keeping container styles
const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#f1f5f9'
    },
    sidebar: {
        backgroundColor: 'var(--primary-color)',
        color: 'white',
        transition: 'width 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '4px 0 10px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        position: 'sticky',
        top: 0,
        height: '100vh',
        zIndex: 100
    },
    sidebarHeader: {
        padding: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
    },
    brand: {
        margin: 0,
        fontSize: '1.5rem',
        fontWeight: 'bold'
    },
    nav: {
        flex: 1,
        padding: '20px 0'
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        padding: '15px 20px',
        color: 'rgba(255,255,255,0.8)',
        textDecoration: 'none',
        transition: 'background 0.2s, color 0.2s',
        marginBottom: '5px'
    },
    navLabel: {
        marginLeft: '15px',
        fontWeight: '500'
    },
    divider: {
        height: '1px',
        backgroundColor: 'rgba(255,255,255,0.1)',
        margin: '10px 20px'
    },
    logoutWrapper: {
        padding: '20px',
        borderTop: '1px solid rgba(255,255,255,0.1)'
    },
    logoutBtn: {
        background: 'transparent',
        border: 'none',
        color: '#f87171',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        fontSize: '1rem',
        padding: '10px',
        width: '100%',
        justifyContent: 'flex-start'
    },
    mainContent: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
    },
    topBar: {
        backgroundColor: 'white',
        padding: '15px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
    },
    toggleBtn: {
        background: 'transparent',
        border: 'none',
        fontSize: '1.2rem',
        cursor: 'pointer',
        color: '#64748b'
    },
    userMenu: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
    },
    greeting: {
        fontWeight: '600',
        color: '#334155'
    },
    avatar: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        backgroundColor: '#e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: '#64748b'
    }
};

export default UserDashboard;
