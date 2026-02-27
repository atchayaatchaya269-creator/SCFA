import React, { useState, useEffect } from 'react';
import { FaUserShield, FaEdit, FaUserTag, FaCheckCircle } from 'react-icons/fa';

const AdminSettings = () => {
    const [adminProfile, setAdminProfile] = useState({
        username: 'Admin',
        email: 'admin@scfa.com',
        role: 'Super Admin'
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setAdminProfile({
                    username: parsedUser.username || 'Admin',
                    email: parsedUser.email || 'admin@example.com',
                    role: parsedUser.role || 'Admin'
                });
            } catch (e) {
                console.error("Error parsing user data", e);
            }
        }
    }, []);

    return (
        <div className="admin-settings">
            <h2 style={styles.pageHeader}>System Settings</h2>

            <div style={styles.grid}>
                {/* Profile Card */}
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}><FaEdit style={{ marginRight: '10px' }} /> Profile Settings</h3>
                    </div>
                    <div style={styles.formContent}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Username</label>
                            <input type="text" value={adminProfile.username} readOnly style={styles.input} />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Email Address</label>
                            <input type="email" value={adminProfile.email} readOnly style={styles.input} />
                        </div>
                        <button style={styles.btn}>Update Profile</button>
                    </div>
                </div>

                {/* Role Management Card - Unique Style as requested */}
                <div style={{ ...styles.card, ...styles.roleCard }}>
                    <div style={{ ...styles.cardHeader, ...styles.roleHeader }}>
                        <h3 style={{ ...styles.cardTitle, color: '#4338ca' }}><FaUserShield style={{ marginRight: '10px' }} /> Role Management</h3>
                    </div>
                    <div style={styles.roleContent}>
                        <div style={styles.currentRole}>
                            <span style={styles.roleLabel}>Your Current Role</span>
                            <div style={styles.badgeWrapper}>
                                <span style={styles.roleBadge}>{adminProfile.role}</span>
                            </div>
                        </div>
                        <p style={styles.roleDesc}>
                            <FaUserTag style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                            You have <strong>Elevated Privileges</strong> to manage the entire SCFA platform.
                        </p>

                        <div style={styles.permissions}>
                            <h4 style={styles.permTitle}>Active Permissions:</h4>
                            <ul style={styles.permList}>
                                <li style={styles.permItem}><FaCheckCircle style={styles.checkIcon} /> Manage Users & Roles</li>
                                <li style={styles.permItem}><FaCheckCircle style={styles.checkIcon} /> View & Download Reports</li>
                                <li style={styles.permItem}><FaCheckCircle style={styles.checkIcon} /> Configure System Settings</li>
                                <li style={styles.permItem}><FaCheckCircle style={styles.checkIcon} /> Moderate Reviews</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    pageHeader: { marginBottom: '30px', color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.2)' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.2)',
        height: '100%'
    },
    cardHeader: { padding: '20px', borderBottom: '1px solid #e2e8f0', backgroundColor: 'rgba(248, 250, 252, 0.5)' },
    cardTitle: { margin: 0, fontSize: '1.1rem', color: '#334155', display: 'flex', alignItems: 'center', fontWeight: '700' },
    formContent: { padding: '25px' },
    formGroup: { marginBottom: '20px' },
    label: { display: 'block', marginBottom: '8px', color: '#475569', fontSize: '0.9rem', fontWeight: '600' },
    input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', color: '#334155', backgroundColor: 'rgba(255,255,255,0.8)', boxSizing: 'border-box' },
    btn: { padding: '12px 24px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95rem', transition: 'background 0.2s', boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)' },

    // Role Card Specifics
    roleCard: { border: '2px solid rgba(99, 102, 241, 0.5)', boxShadow: '0 10px 30px -5px rgba(99, 102, 241, 0.25)' },
    roleHeader: { backgroundColor: 'rgba(224, 231, 255, 0.5)', borderBottom: '1px solid rgba(199, 210, 254, 0.5)' },
    roleContent: { padding: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' },
    currentRole: { marginBottom: '25px', width: '100%' },
    roleLabel: { display: 'block', color: '#64748b', marginBottom: '15px', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 'bold' },
    badgeWrapper: { display: 'flex', justifyContent: 'center' },
    roleBadge: { display: 'inline-block', padding: '10px 30px', backgroundColor: '#4f46e5', color: 'white', borderRadius: '50px', fontSize: '1.4rem', fontWeight: '800', boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)', letterSpacing: '0.5px' },
    roleDesc: { color: '#475569', lineHeight: '1.6', marginBottom: '30px', fontSize: '1.05rem' },
    permissions: { width: '100%', textAlign: 'left', backgroundColor: 'rgba(248, 250, 252, 0.5)', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' },
    permTitle: { margin: '0 0 15px 0', fontSize: '0.95rem', color: '#334155', fontWeight: '700' },
    permList: { listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
    permItem: { display: 'flex', alignItems: 'center', gap: '10px', color: '#475569', fontSize: '0.9rem' },
    checkIcon: { color: '#10b981', flexShrink: 0 }
};

export default AdminSettings;
