import React, { useState } from 'react';
import { login } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await login(email, password);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('userId', res.data.userId);
            localStorage.setItem('username', res.data.username);
            localStorage.setItem('email', res.data.email);
            localStorage.setItem('joinDate', res.data.createdAt);
            navigate('/dashboard');
        } catch (err) {
            alert('Login failed. Please check your credentials.');
        }
    };

    return (
        <div className="login-page" style={styles.page}>
            <div className="login-card" style={styles.card}>
                <div style={styles.header}>
                    <h2 style={styles.heading}>Welcome Back</h2>
                    <p style={styles.subtext}>Please enter your details to sign in.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Email Address</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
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
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
                        Sign In
                    </button>
                </form>

                <div style={styles.footer}>
                    <p style={styles.footerText}>
                        Don't have an account? <Link to="/register" style={styles.link}>Register</Link>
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

export default Login;
