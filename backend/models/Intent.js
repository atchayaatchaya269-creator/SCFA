const mongoose = require('mongoose');

const IntentSchema = new mongoose.Schema({
    review: { type: mongoose.Schema.Types.ObjectId, ref: 'Review', required: true },
    category: { type: String }, // e.g. "Complaint", "Praise", "Query"
    reason: { type: String },
    confidence: { type: Number },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Intent', IntentSchema);
