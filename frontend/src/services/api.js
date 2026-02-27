import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add auth token to requests if available
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (config.headers && token) {
        config.headers['auth-token'] = token;
    }
    return config;
});

export const login = (email, password) => api.post('/user/login', { email, password });
export const register = (username, email, password) => api.post('/user/register', { username, email, password });
export const getReviews = () => api.get('/reviews');
export const submitReview = (reviewData) => api.post('/reviews', reviewData);
export const getUser = (id) => api.get(`/user/${id}`);
export const getUsers = () => api.get('/user/all');
// Remove everything
export const updateUserProfile = (data) => api.put('/user/profile', data);
export const updateProfile = (id, formData) => api.put(`/user/update/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteReview = (id) => api.delete(`/reviews/${id}`);
export const deleteUser = (id) => api.delete(`/user/${id}`);
export const createUser = (userData) => api.post('/user/register', userData);
export const updateUser = (id, userData) => api.put(`/user/update/${id}`, userData);
export const getAnalytics = () => api.get('/analytics');

export default api;
