import React, { useState, useEffect } from 'react';
import { getUsers, deleteUser, createUser, updateUser } from '../../services/api';
import { FaEdit, FaTrash, FaPlus, FaTimes, FaSave } from 'react-icons/fa';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
    const [currentUser, setCurrentUser] = useState(null);
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'user' });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await getUsers();
            setUsers(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch users", err);
            setLoading(false);
        }
    };

    const handleAddClick = () => {
        setModalMode('add');
        setFormData({ username: '', email: '', password: '', role: 'user' });
        setShowModal(true);
    };

    const handleEditClick = (user) => {
        setModalMode('edit');
        setCurrentUser(user);
        setFormData({ username: user.username, email: user.email, password: '', role: user.role });
        setShowModal(true);
    };

    const handleDeleteClick = async (id) => {
        if (window.confirm("Are you sure you want to delete this user?")) {
            try {
                await deleteUser(id);
                fetchUsers(); // Refresh list
            } catch (err) {
                console.error("Failed to delete user", err);
                alert("Failed to delete user");
            }
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'add') {
                await createUser(formData);
            } else {
                await updateUser(currentUser._id, formData);
            }
            setShowModal(false);
            fetchUsers();
        } catch (err) {
            console.error("Failed to save user", err);
            alert("Failed to save user. Email might be in use.");
        }
    };

    return (
        <div className="admin-users">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={styles.pageHeader}>User Management</h2>
                <button style={styles.addBtn} onClick={handleAddClick}>
                    <FaPlus style={{ marginRight: '8px' }} /> Add User
                </button>
            </div>

            <div style={styles.tableCard}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Username</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Role</th>
                            <th style={styles.th}>Joined Date</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ ...styles.td, textAlign: 'center' }}>Loading users...</td></tr>
                        ) : users.length === 0 ? (
                            <tr><td colSpan="5" style={{ ...styles.td, textAlign: 'center' }}>No users found.</td></tr>
                        ) : (
                            users.map(user => {
                                if (!user) return null;
                                return (
                                    <tr key={user._id || Math.random()}>
                                        <td style={styles.td}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={styles.avatar}>{(user.username && user.username.charAt(0).toUpperCase()) || 'U'}</div>
                                                {user.username || 'Unknown'}
                                            </div>
                                        </td>
                                        <td style={styles.td}>{user.email || 'No Email'}</td>
                                        <td style={styles.td}>
                                            <span style={{
                                                ...styles.badge,
                                                backgroundColor: user.role === 'admin' ? '#dbeafe' : '#f3f4f6',
                                                color: user.role === 'admin' ? '#1e40af' : '#374151'
                                            }}>
                                                {user.role || 'user'}
                                            </span>
                                        </td>
                                        <td style={styles.td}>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                                        <td style={styles.td}>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button style={styles.iconBtn} onClick={() => handleEditClick(user)} title="Edit">
                                                    <FaEdit color="#3b82f6" />
                                                </button>
                                                <button style={styles.iconBtn} onClick={() => handleDeleteClick(user._id)} title="Delete">
                                                    <FaTrash color="#ef4444" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <div style={styles.modalHeader}>
                            <h3 style={{ margin: 0, color: '#334155' }}>
                                {modalMode === 'add' ? 'Add New User' : 'Edit User'}
                            </h3>
                            <button onClick={() => setShowModal(false)} style={styles.closeBtn}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleFormSubmit} style={styles.form}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Username</label>
                                <input
                                    type="text"
                                    required
                                    style={styles.input}
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Email</label>
                                <input
                                    type="email"
                                    required
                                    style={styles.input}
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Password {modalMode === 'edit' && <span style={{ fontSize: '0.8rem', fontWeight: 'normal' }}>(Leave blank to keep current)</span>}
                                </label>
                                <input
                                    type="password"
                                    style={styles.input}
                                    required={modalMode === 'add'}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Role</label>
                                <select
                                    style={styles.select}
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div style={styles.modalActions}>
                                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancel</button>
                                <button type="submit" style={styles.saveBtn}>
                                    <FaSave style={{ marginRight: '8px' }} /> Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    pageHeader: { margin: 0, color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.2)' },
    addBtn: { padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#10b981', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', fontWeight: '600', fontSize: '0.95rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
    tableCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255,255,255,0.2)'
    },
    table: { width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' },
    th: { textAlign: 'left', color: '#64748b', fontSize: '0.85rem', fontWeight: '700', padding: '10px 20px', textTransform: 'uppercase', letterSpacing: '0.5px' },
    td: { padding: '15px 20px', color: '#334155', fontSize: '0.95rem', fontWeight: '500', borderBottom: '1px solid #f1f5f9' },
    badge: { padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' },
    avatar: { width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#64748b' },
    iconBtn: { padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' },

    // Modal Styles
    modalOverlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modalContent: { backgroundColor: 'white', borderRadius: '12px', width: '400px', padding: '25px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#64748b' },
    form: { display: 'flex', flexDirection: 'column', gap: '15px' },
    formGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
    label: { fontSize: '0.9rem', fontWeight: '600', color: '#475569' },
    input: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '1rem' },
    select: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '1rem', backgroundColor: 'white' },
    modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' },
    cancelBtn: { padding: '10px 20px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', cursor: 'pointer', fontWeight: '600' },
    saveBtn: { padding: '10px 20px', borderRadius: '6px', border: 'none', background: '#3b82f6', color: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center' }
};

export default AdminUsers;
