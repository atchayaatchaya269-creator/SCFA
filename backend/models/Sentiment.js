const mongoose = require('mongoose');

const SentimentSchema = new mongoose.Schema({
    review: { type: mongoose.Schema.Types.ObjectId, ref: 'Review', required: true },
    score: { type: Number }, // If we had a score, but currently we use label
    category: { type: String, enum: ['Positive', 'Negative', 'Neutral', 'Mixed'] },
    breakdown: {
        positive: { type: Number, default: 0 },
        negative: { type: Number, default: 0 },
        neutral: { type: Number, default: 0 }
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Sentiment', SentimentSchema);
