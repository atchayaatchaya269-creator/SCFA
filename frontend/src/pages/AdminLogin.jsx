import React, { useState } from 'react';
import { login } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { FaUserShield } from 'react-icons/fa';
import { motion } from 'framer-motion';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await login(email, password);
            if (res.data.role === 'admin') {
                localStorage.setItem('token', res.data.token);
                navigate('/admin/dashboard');
            } else {
                alert('Access Denied: Not an admin');
            }
        } catch (err) {
            alert('Admin Login failed');
        }
    };

    return (
        <div style={styles.page}>
            {/* Hero Overlay & Background */}
            <div style={styles.heroOverlay}></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="admin-card"
                style={styles.card}
            >
                <div style={styles.header}>
                    <div style={styles.iconWrapper}>
                        <FaUserShield />
                    </div>
                    <h2 style={styles.heading}>Admin Portal</h2>
                    <p style={styles.subtext}>Secure access for system administrators.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Admin Email</label>
                        <input
                            type="email"
                            placeholder="admin@scfa.ai"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <button type="submit" style={styles.submitBtn}>
                        Access Dashboard
                    </button>
                </form>
            </motion.div>

            <div style={{ marginTop: '20px', zIndex: 2, position: 'relative' }}>
                <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: '500', textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                    &larr; Back to Home
                </Link>
            </div>
        </div>
    );
};

const styles = {
    page: {
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: "url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80') center/cover no-repeat",
        padding: '20px',
        position: 'relative',
        overflow: 'hidden'
    },
    heroOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        // Linear gradient to match the home page feel but full cover for login readability
        background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.85) 0%, rgba(59, 130, 246, 0.85) 100%)',
        zIndex: 0
    },
    card: {
        position: 'relative',
        zIndex: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.95)', // More opaque for readability against busy background
        padding: '40px',
        borderRadius: '24px',
        boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.3)',
        width: '100%',
        maxWidth: '420px',
        overflow: 'hidden'
    },
    header: {
        textAlign: 'center',
        marginBottom: '30px'
    },
    iconWrapper: {
        width: '70px',
        height: '70px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #14b8a6 0%, #3b82f6 100%)', // Match theme colors
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.8rem',
        margin: '0 auto 20px auto',
        boxShadow: '0 10px 20px -5px rgba(59, 130, 246, 0.3)'
    },
    heading: {
        fontSize: '1.8rem',
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: '8px'
    },
    subtext: {
        color: '#64748b',
        fontSize: '0.95rem'
    },
    formGroup: {
        marginBottom: '20px'
    },
    label: {
        display: 'block',
        marginBottom: '8px',
        fontSize: '0.9rem',
        fontWeight: '600',
        color: '#334155',
        marginLeft: '4px'
    },
    input: {
        width: '100%',
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        fontSize: '1rem',
        outline: 'none',
        transition: 'all 0.2s',
        color: '#1e293b',
        backgroundColor: '#f8fafc',
    },
    submitBtn: {
        width: '100%',
        padding: '14px',
        fontSize: '1rem',
        marginTop: '10px',
        borderRadius: '12px',
        background: 'linear-gradient(90deg, #14b8a6 0%, #3b82f6 100%)', // Match theme colors
        color: 'white',
        fontWeight: '600',
        border: 'none',
        cursor: 'pointer',
        boxShadow: '0 4px 15px -3px rgba(59, 130, 246, 0.4)',
        transition: 'transform 0.2s'
    }
};

export default AdminLogin;
