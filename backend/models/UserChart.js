const mongoose = require('mongoose');

const UserChartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    sentimentOverview: {
        positive: { type: Number, default: 0 },
        negative: { type: Number, default: 0 },
        neutral: { type: Number, default: 0 }
    },
    intentDistribution: {
        complaint: { type: Number, default: 0 },
        praise: { type: Number, default: 0 },
        suggestion: { type: Number, default: 0 },
        inquiry: { type: Number, default: 0 }
    },
    topAspects: [{
        aspect: { type: String },
        count: { type: Number },
        sentiment: { type: String }, // e.g., 'Positive', 'Negative' (Dominant)
        sentimentCounts: {
            positive: { type: Number, default: 0 },
            negative: { type: Number, default: 0 },
            neutral: { type: Number, default: 0 }
        }
    }],
    lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('UserChart', UserChartSchema);
