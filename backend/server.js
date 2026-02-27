const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

// Routes
app.get('/', (req, res) => {
    res.send('Smart Customer Feedback Analyzer API');
});

const reviewsRouter = require('./routes/reviews');
const authRouter = require('./routes/auth');

app.use('/api/reviews', reviewsRouter);
app.use('/api/user', authRouter);
app.use('/api/analytics', require('./routes/analytics'));

// Start Server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
