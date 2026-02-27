import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaChevronDown } from 'react-icons/fa';

const Navbar = () => {
    const location = useLocation();

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    // Close dropdown when clicking a link
    const closeDropdown = () => {
        setIsDropdownOpen(false);
    };

    // Helper to determine active link
    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <div className="container" style={styles.container}>
                {/* Left: Logo */}
                <Link to="/" style={styles.logo}>
                    SCFA
                </Link>

                {/* Center: Menu Links */}
                <div className="nav-links" style={styles.links}>
                    <Link to="/" className={`nav-link ${isActive('/')}`}>Home</Link>
                    <Link to="/features" className={`nav-link ${isActive('/features')}`}>Features</Link>
                    <Link to="/about" className={`nav-link ${isActive('/about')}`}>About Us</Link>
                    <Link to="/contact" className={`nav-link ${isActive('/contact')}`}>Contact</Link>
                </div>

                {/* Right: Login Portals */}
                <div className="auth-links" style={styles.auth}>
                    <div className="dropdown" style={{ position: 'relative' }}>
                        <button
                            className="btn btn-primary"
                            style={styles.dropdownBtn}
                            onClick={toggleDropdown}
                        >
                            Login <FaChevronDown style={{ marginLeft: '8px', fontSize: '0.8rem' }} />
                        </button>

                        {isDropdownOpen && (
                            <div className="dropdown-content" style={{ ...styles.dropdownContent, display: 'block' }}>
                                <Link to="/login" onClick={closeDropdown}>User Login</Link>
                                <Link to="/admin/login" onClick={closeDropdown}>Admin Login</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        maxWidth: '100%', // Override .container max-width
        padding: '0 40px', // More padding for "corner" feel
    },
    logo: {
        fontSize: '1.8rem',
        fontWeight: 'bold',
        color: 'var(--primary-color)', /* Purple */
        textDecoration: 'none',
        letterSpacing: '-0.5px'
    },
    links: {
        display: 'flex',
        alignItems: 'center'
    },
    auth: {
        display: 'flex',
        alignItems: 'center'
    },
    dropdownContent: {
        position: 'absolute',
        backgroundColor: '#ffffff',
        minWidth: '180px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        zIndex: 10,
        borderRadius: '12px',
        overflow: 'hidden',
        right: 0,
        top: 'calc(100% + 10px)',
        border: '1px solid #f1f5f9',
        padding: '8px 0',
        textAlign: 'left'
    },
    dropdownBtn: {
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#2563eb', /* Royal Blue to match screenshot */
        padding: '10px 20px',
        borderRadius: '6px', /* Slightly less rounded */
        fontWeight: '600',
        gap: '8px',
        fontSize: '0.95rem',
        color: 'white'
    }
};

export default Navbar;
