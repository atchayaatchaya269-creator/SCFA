import React, { useState } from 'react';
import { register } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, email, password);
            navigate('/login');
        } catch (err) {
            console.error('Registration Error:', err.response ? err.response.data : err.message);
            alert('Registration failed. Please try again.');
        }
    };

    return (
        <div className="register-page" style={styles.page}>
            <div className="register-card" style={styles.card}>
                <div style={styles.header}>
                    <h2 style={styles.heading}>Create Account</h2>
                    <p style={styles.subtext}>Join SCFA to start analyzing feedback.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Full Name</label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Email Address</label>
                        <input
                            type="email"
                            placeholder="john@example.com"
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
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
                        Sign Up
                    </button>
                </form>

                <div style={styles.footer}>
                    <p style={styles.footerText}>
                        Already have an account? <Link to="/login" style={styles.link}>Sign in</Link>
                    </p>
                    <div style={{ marginTop: '15px' }}>
                        <Link to="/" style={styles.homeLink}>Back to Home</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, rgba(20, 184, 166, 0.9) 0%, rgba(59, 130, 246, 0.9) 100%), url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80') center/cover no-repeat`,
        padding: '20px'
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        padding: '40px',
        borderRadius: '16px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        width: '100%',
        maxWidth: '420px',
        border: '1px solid rgba(255, 255, 255, 0.5)'
    },
    header: {
        textAlign: 'center',
        marginBottom: '30px'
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
        color: '#334155'
    },
    input: {
        width: '100%',
        padding: '12px 16px',
        borderRadius: '8px',
        border: '1px solid #cbd5e1',
        fontSize: '1rem',
        outline: 'none',
        transition: 'all 0.2s',
        color: '#1e293b',
        backgroundColor: '#fff'
    },
    submitBtn: {
        width: '100%',
        padding: '12px',
        fontSize: '1rem',
        marginTop: '10px',
        borderRadius: '8px',
        backgroundColor: '#2563eb', // Royal Blue
        color: 'white',
        fontWeight: '600',
        border: 'none',
        cursor: 'pointer',
        transition: 'background-color 0.3s'
    },
    footer: {
        marginTop: '25px',
        textAlign: 'center'
    },
    footerText: {
        color: '#64748b',
        fontSize: '0.95rem'
    },
    link: {
        color: '#2563eb',
        fontWeight: '600',
        textDecoration: 'none'
    },
    homeLink: {
        color: '#64748b',
        fontSize: '0.9rem',
        textDecoration: 'none',
        fontWeight: '500',
        display: 'inline-block',
        marginTop: '5px'
    }
};

export default Register;
