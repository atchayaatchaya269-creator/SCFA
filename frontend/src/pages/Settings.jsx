import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { FaBell, FaLock, FaPalette, FaTrashAlt, FaMoon, FaSun, FaToggleOn, FaToggleOff, FaSave } from 'react-icons/fa';

const Settings = () => {
    const { theme, toggleTheme, setTheme } = useTheme();
    const isDark = theme === 'dark';

    const [notifications, setNotifications] = useState({
        email: true,
        marketing: false,
        security: true
    });
    const [passwordData, setPasswordData] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    const toggleNotification = (key) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handlePasswordChange = (e) => {
        e.preventDefault();
        alert('Password update feature coming soon!');
        setPasswordData({ current: '', new: '', confirm: '' });
    };

    const currentStyles = {
        title: {
            ...styles.pageTitle,
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        glassCard: {
            ...styles.glassCard,
            background: isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.7)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.5)',
        },
        section: {
            ...styles.section,
            background: isDark ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255,255,255,0.5)',
            border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(255,255,255,0.6)'
        },
        sectionTitle: {
            ...styles.sectionTitle,
            color: isDark ? '#e2e8f0' : '#334155'
        },
        iconBox: {
            ...styles.iconBox,
            background: isDark ? '#1e293b' : 'white',
            color: isDark ? '#818cf8' : '#6366f1'
        },
        toggleLabel: {
            ...styles.toggleLabel,
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        toggleDesc: {
            ...styles.toggleDesc,
            color: isDark ? '#94a3b8' : '#64748b'
        },
        themeOption: {
            ...styles.themeOption,
            background: isDark ? '#1e293b' : 'white',
            color: isDark ? '#e2e8f0' : '#475569',
            border: isDark ? '1px solid #334155' : '1px solid transparent'
        },
        input: {
            ...styles.input,
            background: isDark ? '#0f172a' : 'white',
            border: isDark ? '1px solid #334155' : '1px solid #cbd5e1',
            color: isDark ? '#f1f5f9' : '#1e293b'
        }
    };

    return (
        <div style={styles.pageContainer}>
            <div style={styles.blob1}></div>
            <div style={styles.blob2}></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                style={currentStyles.glassCard}
            >
                <h1 style={currentStyles.title}>Settings</h1>

                {/* Notifications Section */}
                <Section title="Notifications" icon={<FaBell />} currentStyles={currentStyles}>
                    <ToggleItem
                        label="Email Notifications"
                        desc="Receive updates about your account activity."
                        isOn={notifications.email}
                        onToggle={() => toggleNotification('email')}
                        currentStyles={currentStyles}
                    />
                    <ToggleItem
                        label="Marketing Emails"
                        desc="Receive news, updates, and special offers."
                        isOn={notifications.marketing}
                        onToggle={() => toggleNotification('marketing')}
                        currentStyles={currentStyles}
                    />
                    <ToggleItem
                        label="Security Alerts"
                        desc="Get notified about unusual login attempts."
                        isOn={notifications.security}
                        onToggle={() => toggleNotification('security')}
                        currentStyles={currentStyles}
                    />
                </Section>

                {/* Appearance Section */}
                <Section title="Appearance" icon={<FaPalette />} currentStyles={currentStyles}>
                    <div style={styles.themeSelector}>
                        <div
                            style={{
                                ...currentStyles.themeOption,
                                borderColor: theme === 'light' ? '#6366f1' : currentStyles.themeOption.border
                            }}
                            onClick={() => setTheme('light')}
                        >
                            <FaSun style={{ color: '#f59e0b', fontSize: '1.5rem', marginBottom: '10px' }} />
                            <span>Light Mode</span>
                        </div>
                        <div
                            style={{
                                ...currentStyles.themeOption,
                                borderColor: theme === 'dark' ? '#6366f1' : currentStyles.themeOption.border
                            }}
                            onClick={() => setTheme('dark')}
                        >
                            <FaMoon style={{ color: '#6366f1', fontSize: '1.5rem', marginBottom: '10px' }} />
                            <span>Dark Mode</span>
                        </div>
                    </div>
                </Section>

                {/* Security Section */}
                <Section title="Security" icon={<FaLock />} currentStyles={currentStyles}>
                    <form onSubmit={handlePasswordChange} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <input
                                type="password"
                                placeholder="Current Password"
                                style={currentStyles.input}
                                value={passwordData.current}
                                onChange={e => setPasswordData({ ...passwordData, current: e.target.value })}
                            />
                        </div>
                        <div style={styles.row}>
                            <input
                                type="password"
                                placeholder="New Password"
                                style={{ ...currentStyles.input, flex: 1 }}
                                value={passwordData.new}
                                onChange={e => setPasswordData({ ...passwordData, new: e.target.value })}
                            />
                            <input
                                type="password"
                                placeholder="Confirm New Password"
                                style={{ ...currentStyles.input, flex: 1 }}
                                value={passwordData.confirm}
                                onChange={e => setPasswordData({ ...passwordData, confirm: e.target.value })}
                            />
                        </div>
                        <button type="submit" style={styles.saveBtn}>
                            <FaSave style={{ marginRight: '8px' }} /> Update Password
                        </button>
                    </form>
                </Section>

                {/* Danger Zone */}
                <div style={styles.dangerZone}>
                    <div style={styles.dangerHeader}>
                        <FaTrashAlt style={{ color: '#ef4444', marginRight: '10px' }} />
                        <span style={styles.dangerTitle}>Danger Zone</span>
                    </div>
                    <p style={styles.dangerDesc}>Once you delete your account, there is no going back. Please be certain.</p>
                    <button style={styles.deleteBtn}>Delete Account</button>
                </div>

            </motion.div>
        </div>
    );
};

// Helper Components
// Updated to accept currentStyles and use them
const Section = ({ title, icon, children, currentStyles }) => (
    <div style={currentStyles.section}>
        <div style={styles.sectionHeader}>
            <div style={currentStyles.iconBox}>{icon}</div>
            <h2 style={currentStyles.sectionTitle}>{title}</h2>
        </div>
        <div style={styles.sectionContent}>
            {children}
        </div>
    </div>
);

const ToggleItem = ({ label, desc, isOn, onToggle, currentStyles }) => (
    <div style={styles.toggleItem}>
        <div style={{ flex: 1 }}>
            <h4 style={currentStyles.toggleLabel}>{label}</h4>
            <p style={currentStyles.toggleDesc}>{desc}</p>
        </div>
        <div onClick={onToggle} style={{ cursor: 'pointer', fontSize: '2rem', color: isOn ? '#10b981' : '#cbd5e1' }}>
            {isOn ? <FaToggleOn /> : <FaToggleOff />}
        </div>
    </div>
);




const styles = {
    pageContainer: {
        minHeight: '80vh',
        display: 'flex',
        justifyContent: 'center',
        padding: '30px 20px',
        position: 'relative',
        background: 'transparent',
        overflow: 'hidden'
    },
    blob1: {
        position: 'absolute',
        top: '-10%',
        right: '-10%',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, rgba(0,0,0,0) 70%)',
        borderRadius: '50%',
        zIndex: 0
    },
    blob2: {
        position: 'absolute',
        bottom: '-10%',
        left: '-10%',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, rgba(0,0,0,0) 70%)',
        borderRadius: '50%',
        zIndex: 0
    },
    glassCard: {
        background: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '24px',
        border: '1px solid rgba(255, 255, 255, 0.5)',
        boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.05)',
        padding: '40px',
        width: '100%',
        maxWidth: '800px',
        zIndex: 1
    },
    pageTitle: {
        fontSize: '2rem',
        fontWeight: '800',
        color: '#1e293b',
        marginBottom: '30px',
        textAlign: 'center'
    },
    section: {
        marginBottom: '40px',
        background: 'rgba(255,255,255,0.5)',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid rgba(255,255,255,0.6)'
    },
    sectionHeader: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: '20px',
        borderBottom: '1px solid rgba(0,0,0,0.05)',
        paddingBottom: '15px'
    },
    iconBox: {
        width: '36px',
        height: '36px',
        borderRadius: '8px',
        background: 'white',
        color: '#6366f1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: '15px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    sectionTitle: {
        fontSize: '1.2rem',
        fontWeight: '700',
        color: '#334155',
        margin: 0
    },
    toggleItem: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
        padding: '10px 0'
    },
    toggleLabel: {
        fontSize: '1rem',
        fontWeight: '600',
        color: '#1e293b',
        margin: '0 0 5px 0'
    },
    toggleDesc: {
        fontSize: '0.85rem',
        color: '#64748b',
        margin: 0
    },
    themeSelector: {
        display: 'flex',
        gap: '20px'
    },
    themeOption: {
        flex: 1,
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        textAlign: 'center',
        cursor: 'pointer',
        border: '2px solid transparent',
        transition: 'all 0.2s',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontWeight: '600',
        color: '#475569'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    inputGroup: {
        width: '100%'
    },
    row: {
        display: 'flex',
        gap: '15px'
    },
    input: {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #cbd5e1',
        outline: 'none',
        fontSize: '0.95rem'
    },
    saveBtn: {
        alignSelf: 'flex-start',
        padding: '12px 24px',
        background: '#1e293b',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        marginTop: '10px'
    },
    dangerZone: {
        border: '1px solid #fecaca',
        background: '#fef2f2',
        borderRadius: '16px',
        padding: '20px'
    },
    dangerHeader: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: '10px'
    },
    dangerTitle: {
        color: '#b91c1c',
        fontWeight: '700',
        fontSize: '1.1rem'
    },
    dangerDesc: {
        color: '#7f1d1d',
        fontSize: '0.9rem',
        marginBottom: '15px'
    },
    deleteBtn: {
        background: '#ef4444',
        color: 'white',
        border: 'none',
        padding: '10px 20px',
        borderRadius: '8px',
        fontWeight: '600',
        cursor: 'pointer'
    }
};

export default Settings;
