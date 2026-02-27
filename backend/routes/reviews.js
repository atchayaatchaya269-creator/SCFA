const express = require('express');
const router = express.Router();
const Review = require('../models/Review');

const verify = require('../middleware/verifyToken');

// Get all reviews (Admin sees all, User sees own)
// Get all reviews (Admin sees all, User sees own)
router.get('/', verify, async (req, res) => {
    try {
        console.log('GET /reviews - User:', req.user);
        let query = {};
        if (req.user.role !== 'admin') {
            query = { user: req.user._id };
        }
        console.log('GET /reviews - Query:', query);

        // Populate the normalized fields
        const reviewsData = await Review.find(query)
            .populate('user', 'username email')
            .populate('sentiment')
            .populate('intent')
            .populate('aspects')
            .sort({ createdAt: -1 });

        // Map the results to maintain API compatibility for the frontend
        const reviews = reviewsData.map(r => {
            const rObj = r.toObject();
            return {
                ...rObj,
                // Flatten the structure for frontend compatibility
                sentiment: r.sentiment?.category || 'Neutral',
                intent: r.intent?.category || 'Query',
                intent_reason: r.intent?.reason || '',
                // Handle missing or potentially unpopulated aspects (legacy data)
                aspects: (Array.isArray(r.aspects) ? r.aspects : []).map(a => ({
                    aspect: a?.aspect || 'Unknown',
                    sentiment: a?.sentiment || 'Neutral',
                    confidence: a?.confidence || 0
                })),
                sentiment_breakdown: r.sentiment?.breakdown || { positive: 0, negative: 0, neutral: 0 },
                // Keep the raw refs too if needed, but the above overrides strictly match old format expectations
            };
        });

        res.json({ reviews, debug: { user: req.user, query } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

const axios = require('axios');
const Sentiment = require('../models/Sentiment');
const Intent = require('../models/Intent');
const ReviewAspect = require('../models/ReviewAspect');

const { syncUserChart } = require('../controllers/analytics');

// Submit a review
router.post('/', verify, async (req, res) => {
    try {
        // Call ML service
        let analysis = {
            sentiment: 'Neutral',
            aspects: [],
            intent: 'Query',
            intent_reason: '',
            sentiment_breakdown: { positive: 0, negative: 0, neutral: 100 }
        };

        try {
            const mlResponse = await axios.post('http://localhost:5001/analyze', {
                text: req.body.reviewText
            });
            analysis = mlResponse.data;
        } catch (mlErr) {
            console.error('ML Service Error:', mlErr.message);
        }

        // 1. Create the Review document first (to get ID)
        const review = new Review({
            reviewText: req.body.reviewText,
            user: req.user._id
        });
        const savedReview = await review.save();

        // 2. Create Sentiment document
        const sentimentDoc = new Sentiment({
            review: savedReview._id,
            category: analysis.sentiment,
            breakdown: analysis.sentiment_breakdown
        });
        await sentimentDoc.save();

        // 3. Create Intent document
        const intentDoc = new Intent({
            review: savedReview._id,
            category: analysis.intent,
            reason: analysis.intent_reason
        });
        await intentDoc.save();

        // 4. Create ReviewAspect documents
        let aspectIds = [];
        if (Array.isArray(analysis.aspects)) {
            for (const a of analysis.aspects) {
                const aspectDoc = new ReviewAspect({
                    review: savedReview._id,
                    aspect: a.aspect,
                    sentiment: a.sentiment,
                    confidence: a.confidence
                });
                const savedAspect = await aspectDoc.save();
                aspectIds.push(savedAspect._id);
            }
        }

        // 5. Update Review with references
        savedReview.sentiment = sentimentDoc._id;
        savedReview.intent = intentDoc._id;
        savedReview.aspects = aspectIds;

        await savedReview.save();

        // Sync analytics
        // Fire and forget (don't await) or await depending on performance needs.
        // For consistency, let's await it but catch errors so it doesn't fail the request.
        try {
            await syncUserChart(req.user._id);
        } catch (syncErr) {
            console.error('Failed to sync analytics:', syncErr);
        }

        // Return the formatted response (similar to GET)
        const populatedReview = {
            ...savedReview.toObject(),
            sentiment: analysis.sentiment,
            intent: analysis.intent,
            intent_reason: analysis.intent_reason,
            aspects: analysis.aspects,
            sentiment_breakdown: analysis.sentiment_breakdown
        };

        res.status(201).json(populatedReview);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a review
router.delete('/:id', verify, async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: "Review not found" });

        // Check ownership or admin status
        if (review.user.toString() !== req.user._id && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Access denied" });
        }

        // Cascade delete related documents
        await Sentiment.deleteMany({ review: req.params.id });
        await Intent.deleteMany({ review: req.params.id });
        await ReviewAspect.deleteMany({ review: req.params.id });

        await Review.findByIdAndDelete(req.params.id);

        // Sync analytics
        try {
            // Note: If deleting another user's review as admin, we should sync THAT user's chart.
            // But here req.user._id is the caller.
            // Let's sync the review owner's chart.
            await syncUserChart(review.user);
        } catch (syncErr) {
            console.error('Failed to sync analytics:', syncErr);
        }

        res.json({ message: "Review and associated data deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
