const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewText: { type: String, required: true },

    // Normalized references
    sentiment: { type: mongoose.Schema.Types.ObjectId, ref: 'Sentiment' },
    intent: { type: mongoose.Schema.Types.ObjectId, ref: 'Intent' },
    aspects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ReviewAspect' }],

    // Removed embedded fields in favor of references
    // sentiment: String, intent: String, aspects: [], analysis: {} 

    status: { type: String, enum: ['Open', 'In Review', 'Resolved'], default: 'Open' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', ReviewSchema);
