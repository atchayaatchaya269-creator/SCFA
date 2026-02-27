import React, { useState } from 'react';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaPaperPlane } from 'react-icons/fa';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        alert('Thank you for contacting us! We will get back to you shortly.');
        setFormData({ name: '', email: '', message: '' });
    };

    return (
        <div className="contact-page" style={styles.page}>
            <div className="container">
                <div style={styles.header}>
                    <h1 style={styles.heading}>Get in Touch</h1>
                    <p style={styles.subheading}>Have questions about our platform? We'd love to hear from you.</p>
                </div>

                <div style={styles.contentWrapper}>
                    {/* Contact Info */}
                    <div style={styles.infoSection}>
                        <div style={styles.infoItem}>
                            <div style={styles.iconWrapper}><FaEnvelope /></div>
                            <div>
                                <h3 style={styles.infoTitle}>Email Us</h3>
                                <p style={styles.infoText}>support@scfa.ai</p>
                                <p style={styles.infoText}>sales@scfa.ai</p>
                            </div>
                        </div>
                        <div style={styles.infoItem}>
                            <div style={styles.iconWrapper}><FaPhone /></div>
                            <div>
                                <h3 style={styles.infoTitle}>Call Us</h3>
                                <p style={styles.infoText}>+1 (555) 123-4567</p>
                                <p style={styles.infoText}>Mon-Fri, 9am - 6pm EST</p>
                            </div>
                        </div>
                        <div style={styles.infoItem}>
                            <div style={styles.iconWrapper}><FaMapMarkerAlt /></div>
                            <div>
                                <h3 style={styles.infoTitle}>Visit Us</h3>
                                <p style={styles.infoText}>123 Innovation Drive,</p>
                                <p style={styles.infoText}>Tech Park, New York, NY</p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div style={styles.formSection}>
                        <form onSubmit={handleSubmit} style={styles.form}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    style={styles.input}
                                    required
                                    placeholder="John Doe"
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    style={styles.input}
                                    required
                                    placeholder="john@example.com"
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Message</label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    style={styles.textarea}
                                    required
                                    placeholder="How can we help you?"
                                    rows="5"
                                ></textarea>
                            </div>
                            <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
                                Send Message <FaPaperPlane style={{ marginLeft: '10px' }} />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: {
        padding: '80px 0',
        backgroundColor: '#ffffff',
        minHeight: '90vh'
    },
    header: {
        textAlign: 'center',
        marginBottom: '60px'
    },
    heading: {
        fontSize: '3rem',
        color: '#1e293b',
        fontWeight: '800',
        marginBottom: '15px'
    },
    subheading: {
        fontSize: '1.2rem',
        color: '#64748b'
    },
    contentWrapper: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '60px',
        maxWidth: '1000px',
        margin: '0 auto'
    },
    infoSection: {
        flex: '1',
        minWidth: '300px'
    },
    infoItem: {
        display: 'flex',
        alignItems: 'flex-start',
        marginBottom: '40px'
    },
    iconWrapper: {
        width: '50px',
        height: '50px',
        borderRadius: '12px',
        backgroundColor: '#f0fdf4', /* Light Green/Teal mix */
        color: 'var(--accent-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.2rem',
        marginRight: '20px'
    },
    infoTitle: {
        fontSize: '1.2rem',
        fontWeight: '700',
        color: '#334155',
        marginBottom: '5px'
    },
    infoText: {
        color: '#64748b',
        lineHeight: '1.6'
    },
    formSection: {
        flex: '1.5',
        minWidth: '350px'
    },
    form: {
        backgroundColor: '#f8fafc',
        padding: '40px',
        borderRadius: '16px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
    },
    formGroup: {
        marginBottom: '20px'
    },
    label: {
        display: 'block',
        marginBottom: '8px',
        fontWeight: '600',
        color: '#334155'
    },
    input: {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #cbd5e1',
        backgroundColor: 'white',
        fontSize: '1rem',
        outline: 'none',
        transition: 'border-color 0.3s'
    },
    textarea: {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #cbd5e1',
        backgroundColor: 'white',
        fontSize: '1rem',
        outline: 'none',
        resize: 'vertical',
        fontFamily: 'inherit'
    },
    submitBtn: {
        width: '100%',
        padding: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.1rem'
    }
};

export default Contact;
