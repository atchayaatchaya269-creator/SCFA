const express = require('express');
const router = express.Router();
const UserChart = require('../models/UserChart');
const verify = require('../middleware/verifyToken');
const { syncUserChart } = require('../controllers/analytics');

// Get analytics data for the authenticated user
router.get('/', verify, async (req, res) => {
    try {
        let chartData = await UserChart.findOne({ user: req.user._id });

        if (!chartData) {
            return res.json({
                sentimentOverview: { positive: 0, negative: 0, neutral: 0 },
                intentDistribution: { complaint: 0, praise: 0, suggestion: 0, inquiry: 0 },
                topAspects: []
            });
        }
        res.json(chartData);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Force sync/recalculate analytics data
router.post('/sync', verify, async (req, res) => {
    try {
        const updatedChart = await syncUserChart(req.user._id);
        res.json(updatedChart);
    } catch (err) {
        console.error("Sync error:", err);
        res.status(500).json({ message: "Failed to sync analytics data", error: err.message });
    }
});

module.exports = router;
