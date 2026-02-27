const mongoose = require('mongoose');

const ReviewAspectSchema = new mongoose.Schema({
    review: { type: mongoose.Schema.Types.ObjectId, ref: 'Review', required: true },
    aspect: { type: String, required: true }, // The aspect name, e.g. "Quality"
    sentiment: { type: String, enum: ['Positive', 'Negative', 'Neutral'] },
    confidence: { type: Number },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ReviewAspect', ReviewAspectSchema);
