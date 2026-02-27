import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaEnvelope, FaCalendarAlt, FaEdit, FaShieldAlt, FaMedal, FaPhone, FaBuilding, FaCamera, FaSave, FaTimes } from 'react-icons/fa';
import { getUser, updateProfile } from '../services/api';

import { useTheme } from '../context/ThemeContext';

const Profile = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        phoneNumber: '',
        company: ''
    });
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const userId = localStorage.getItem('userId');

    useEffect(() => {
        if (userId) {
            fetchUserData();
        }
    }, [userId]);

    const fetchUserData = async () => {
        try {
            const res = await getUser(userId);
            setUser(res.data);
            setFormData({
                fullName: res.data.fullName || '',
                phoneNumber: res.data.phoneNumber || '',
                company: res.data.company || ''
            });
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const currentStyles = {
        glassCard: {
            ...styles.glassCard,
            background: isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.7)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.5)',
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        username: {
            ...styles.username,
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        usernameSub: {
            ...styles.usernameSub,
            color: isDark ? '#94a3b8' : '#64748b'
        },
        sectionTitle: {
            ...styles.sectionTitle,
            color: isDark ? '#e2e8f0' : '#334155',
            borderLeft: isDark ? '4px solid #818cf8' : '4px solid #6366f1'
        },
        infoItem: {
            ...styles.infoItem,
            background: isDark ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255,255,255,0.6)',
            border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(255,255,255,0.8)'
        },
        iconBox: {
            ...styles.iconBox,
            background: isDark ? '#1e293b' : 'white',
            color: isDark ? '#818cf8' : '#6366f1'
        },
        infoLabel: {
            ...styles.infoLabel,
            color: isDark ? '#94a3b8' : '#64748b'
        },
        infoValue: {
            ...styles.infoValue,
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        label: {
            ...styles.label,
            color: isDark ? '#e2e8f0' : '#334155'
        },
        input: {
            ...styles.input,
            background: isDark ? '#0f172a' : 'white',
            border: isDark ? '1px solid #334155' : '1px solid #cbd5e1',
            color: isDark ? '#f1f5f9' : '#1e293b'
        },
        inputIcon: {
            ...styles.inputIcon,
            color: isDark ? '#94a3b8' : '#94a3b8'
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfilePhoto(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('fullName', formData.fullName);
        data.append('phoneNumber', formData.phoneNumber);
        data.append('company', formData.company);
        if (profilePhoto) {
            data.append('profilePhoto', profilePhoto);
        }

        try {
            await updateProfile(userId, data);
            setIsEditing(false);
            fetchUserData(); // Refresh data
        } catch (err) {
            console.error('Error updating profile:', err);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading profile...</div>;
    if (!user) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Please log in to view profile.</div>;

    const displayPhoto = previewUrl || (user.profilePhoto ? `http://localhost:5000/${user.profilePhoto}` : null);

    return (
        <div style={styles.pageContainer}>
            <div style={styles.blob1}></div>
            <div style={styles.blob2}></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={currentStyles.glassCard}
            >
                {/* Header Section */}
                <div style={styles.header}>
                    <div style={styles.avatarContainer}>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            style={styles.avatarRing}
                        ></motion.div>

                        <div style={styles.avatar}>
                            {displayPhoto ? (
                                <img src={displayPhoto} alt="Profile" style={styles.avatarImg} />
                            ) : (
                                user.username.charAt(0).toUpperCase()
                            )}

                            {isEditing && (
                                <label style={styles.cameraIcon}>
                                    <FaCamera />
                                    <input type="file" style={{ display: 'none' }} onChange={handleFileChange} accept="image/*" />
                                </label>
                            )}
                        </div>
                        <div style={styles.onlineBadge}></div>
                    </div>

                    <h1 style={currentStyles.username}>{user.fullName || user.username}</h1>
                    <p style={currentStyles.usernameSub}>@{user.username}</p>

                    {!isEditing && (
                        <div style={styles.badgeRow}>
                            <span style={styles.premiumBadge}><FaMedal style={{ marginRight: 5 }} /> Premium Member</span>
                            <span style={styles.verifiedBadge}><FaShieldAlt style={{ marginRight: 5 }} /> Verified</span>
                        </div>
                    )}
                </div>

                {/* Edit Mode vs View Mode */}
                <AnimatePresence mode='wait'>
                    {isEditing ? (
                        <motion.form
                            key="edit-form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            onSubmit={handleSubmit}
                            style={styles.form}
                        >
                            <div style={styles.formGroup}>
                                <label style={currentStyles.label}>Full Name</label>
                                <div style={styles.inputWrapper}>
                                    <FaUser style={currentStyles.inputIcon} />
                                    <input
                                        type="text"
                                        style={currentStyles.input}
                                        value={formData.fullName}
                                        onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                                        placeholder="Enter full name"
                                    />
                                </div>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={currentStyles.label}>Phone Number</label>
                                <div style={styles.inputWrapper}>
                                    <FaPhone style={currentStyles.inputIcon} />
                                    <input
                                        type="text"
                                        style={currentStyles.input}
                                        value={formData.phoneNumber}
                                        onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                                        placeholder="+1 234 567 890"
                                    />
                                </div>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={currentStyles.label}>Company / Organization</label>
                                <div style={styles.inputWrapper}>
                                    <FaBuilding style={currentStyles.inputIcon} />
                                    <input
                                        type="text"
                                        style={currentStyles.input}
                                        value={formData.company}
                                        onChange={e => setFormData({ ...formData, company: e.target.value })}
                                        placeholder="Company Name"
                                    />
                                </div>
                            </div>

                            <div style={styles.btnRow}>
                                <button type="button" style={styles.cancelBtn} onClick={() => setIsEditing(false)}>
                                    <FaTimes style={{ marginRight: 5 }} /> Cancel
                                </button>
                                <button type="submit" style={styles.saveBtn}>
                                    <FaSave style={{ marginRight: 5 }} /> Save Changes
                                </button>
                            </div>
                        </motion.form>
                    ) : (
                        <motion.div
                            key="view-mode"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            style={styles.infoSection}
                        >
                            <h3 style={currentStyles.sectionTitle}>Basic Info</h3>
                            <div style={styles.infoList}>
                                <InfoItem icon={<FaEnvelope />} label="Email Address" value={user.email} currentStyles={currentStyles} />
                                <InfoItem icon={<FaPhone />} label="Phone Number" value={user.phoneNumber || 'Not set'} currentStyles={currentStyles} />
                                <InfoItem icon={<FaBuilding />} label="Company" value={user.company || 'Not set'} currentStyles={currentStyles} />
                                <InfoItem icon={<FaCalendarAlt />} label="Member Since" value={new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} currentStyles={currentStyles} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                                <button onClick={() => setIsEditing(true)} style={styles.editBtn}>
                                    <FaEdit style={{ marginRight: '8px' }} /> Edit Profile
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

// Helper Components
const InfoItem = ({ icon, label, value, currentStyles }) => (
    <div style={currentStyles.infoItem}>
        <div style={currentStyles.iconBox}>{icon}</div>
        <div style={styles.infoText}>
            <p style={currentStyles.infoLabel}>{label}</p>
            <p style={currentStyles.infoValue}>{value}</p>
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
        left: '-10%',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(0,0,0,0) 70%)',
        borderRadius: '50%',
        zIndex: 0
    },
    blob2: {
        position: 'absolute',
        bottom: '-10%',
        right: '-10%',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, rgba(0,0,0,0) 70%)',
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
        padding: '50px',
        width: '100%',
        maxWidth: '700px',
        zIndex: 1,
        textAlign: 'center'
    },
    header: {
        marginBottom: '40px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
    },
    avatarContainer: {
        position: 'relative',
        width: '130px',
        height: '130px',
        marginBottom: '20px'
    },
    avatar: {
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)',
        color: 'white',
        fontSize: '3.5rem',
        fontWeight: 'bold',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 10px 20px rgba(79, 70, 229, 0.3)',
        position: 'relative',
        zIndex: 2,
        overflow: 'hidden'
    },
    avatarImg: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    avatarRing: {
        position: 'absolute',
        top: '-5px',
        left: '-5px',
        right: '-5px',
        bottom: '-5px',
        borderRadius: '50%',
        border: '2px dashed #a855f7',
        zIndex: 1
    },
    cameraIcon: {
        position: 'absolute',
        bottom: '0',
        left: '0',
        width: '100%',
        padding: '5px 0',
        background: 'rgba(0,0,0,0.6)',
        color: 'white',
        fontSize: '1.2rem',
        cursor: 'pointer',
        display: 'flex',
        justifyContent: 'center'
    },
    onlineBadge: {
        position: 'absolute',
        bottom: '8px',
        right: '8px',
        width: '24px',
        height: '24px',
        backgroundColor: '#10b981',
        borderRadius: '50%',
        border: '4px solid white',
        zIndex: 3
    },
    username: {
        fontSize: '2.5rem',
        fontWeight: '800',
        color: '#1e293b',
        margin: '0 0 5px 0',
        letterSpacing: '-1px'
    },
    usernameSub: {
        color: '#64748b',
        fontSize: '1rem',
        marginBottom: '15px'
    },
    badgeRow: {
        display: 'flex',
        gap: '10px'
    },
    premiumBadge: {
        background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)',
        color: 'white',
        padding: '6px 14px',
        borderRadius: '20px',
        fontSize: '0.85rem',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        boxShadow: '0 4px 6px -1px rgba(245, 158, 11, 0.3)'
    },
    verifiedBadge: {
        background: '#e0e7ff',
        color: '#4f46e5',
        padding: '6px 14px',
        borderRadius: '20px',
        fontSize: '0.85rem',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center'
    },
    infoSection: {
        textAlign: 'left',
        marginBottom: '20px'
    },
    sectionTitle: {
        fontSize: '1.2rem',
        fontWeight: '700',
        color: '#334155',
        marginBottom: '20px',
        paddingLeft: '10px',
        borderLeft: '4px solid #6366f1'
    },
    infoList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        marginBottom: '30px'
    },
    infoItem: {
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(255,255,255,0.6)',
        padding: '15px 20px',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.8)'
    },
    iconBox: {
        width: '45px',
        height: '45px',
        borderRadius: '12px',
        background: 'white',
        color: '#6366f1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.2rem',
        marginRight: '20px',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
    },
    infoText: {
        flex: 1
    },
    infoLabel: {
        fontSize: '0.85rem',
        color: '#64748b',
        margin: '0 0 4px 0',
        fontWeight: '500'
    },
    infoValue: {
        fontSize: '1.1rem',
        color: '#1e293b',
        fontWeight: '600',
        margin: 0
    },
    editBtn: {
        background: '#1e293b',
        color: 'white',
        border: 'none',
        padding: '16px 40px',
        borderRadius: '30px',
        fontSize: '1.1rem',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        boxShadow: '0 10px 20px -5px rgba(30, 41, 59, 0.3)',
        outline: 'none',
        transition: 'all 0.2s'
    },
    form: {
        textAlign: 'left'
    },
    formGroup: {
        marginBottom: '20px'
    },
    label: {
        display: 'block',
        fontSize: '0.9rem',
        fontWeight: '600',
        color: '#334155',
        marginBottom: '8px'
    },
    inputWrapper: {
        position: 'relative'
    },
    inputIcon: {
        position: 'absolute',
        left: '12px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#94a3b8'
    },
    input: {
        width: '100%',
        padding: '12px 12px 12px 40px',
        borderRadius: '10px',
        border: '1px solid #cbd5e1',
        fontSize: '1rem',
        outline: 'none',
        transition: 'border-color 0.2s'
    },
    btnRow: {
        display: 'flex',
        justifyContent: 'center',
        gap: '15px',
        marginTop: '30px'
    },
    cancelBtn: {
        background: '#e2e8f0',
        color: '#475569',
        border: 'none',
        padding: '12px 24px',
        borderRadius: '10px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center'
    },
    saveBtn: {
        background: '#6366f1',
        color: 'white',
        border: 'none',
        padding: '12px 24px',
        borderRadius: '10px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center'
    }
};

export default Profile;
