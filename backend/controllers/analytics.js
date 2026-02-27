const UserChart = require('../models/UserChart');
const Review = require('../models/Review');
const Sentiment = require('../models/Sentiment');
const Intent = require('../models/Intent');
const ReviewAspect = require('../models/ReviewAspect');

const syncUserChart = async (userId) => {
    try {
        // Fetch all reviews for the user with populated fields
        const reviews = await Review.find({ user: userId })
            .populate('sentiment')
            .populate('intent')
            .populate('aspects');

        // Initialize aggregation structures
        const sentimentOverview = { positive: 0, negative: 0, neutral: 0 };
        const intentDistribution = { complaint: 0, praise: 0, suggestion: 0, inquiry: 0 };
        const aspectMap = {};

        reviews.forEach(review => {
            // 1. Aggregating Sentiment
            if (review.sentiment && review.sentiment.category) {
                const cat = review.sentiment.category.toLowerCase();
                if (sentimentOverview[cat] !== undefined) {
                    sentimentOverview[cat]++;
                } else if (cat === 'mixed') {
                    sentimentOverview.neutral++;
                }
            }

            // 2. Aggregating Intent
            if (review.intent && review.intent.category) {
                const cat = review.intent.category.toLowerCase();
                if (intentDistribution[cat] !== undefined) {
                    intentDistribution[cat]++;
                } else if (cat === 'query') {
                    intentDistribution.inquiry++;
                }
            }

            // 3. Aggregating Aspects
            if (review.aspects && Array.isArray(review.aspects)) {
                review.aspects.forEach(aspectObj => {
                    if (aspectObj.aspect) {
                        const aspectName = typeof aspectObj === 'object' ? aspectObj.aspect : aspectObj;
                        const key = typeof aspectName === 'string' ? aspectName.toLowerCase() : '';

                        if (key) {
                            if (!aspectMap[key]) {
                                aspectMap[key] = {
                                    name: aspectName,
                                    count: 0,
                                    sentiments: { Positive: 0, Negative: 0, Neutral: 0, Mixed: 0 }
                                };
                            }

                            aspectMap[key].count++;

                            // The aspectObj represents a ReviewAspect document
                            let aspectSent = (aspectObj.sentiment || 'Neutral').toLowerCase();
                            // Standardize to Capitalized
                            aspectSent = aspectSent.charAt(0).toUpperCase() + aspectSent.slice(1);

                            if (aspectMap[key].sentiments[aspectSent] !== undefined) {
                                aspectMap[key].sentiments[aspectSent]++;
                            } else {
                                // Default to Neutral if unknown mapping
                                aspectMap[key].sentiments['Neutral']++;
                            }
                        }
                    }
                });
            }
        });

        // Process aspect map to array
        const topAspects = Object.values(aspectMap).map(item => {
            // Determine dominant sentiment
            let dominantSentiment = 'Neutral';
            let maxCount = -1;

            // For Mixed, we'll just consider it Neutral in the final breakdown or ignore it for dominant calc
            const positive = item.sentiments['Positive'] || 0;
            const negative = item.sentiments['Negative'] || 0;
            const neutral = (item.sentiments['Neutral'] || 0) + (item.sentiments['Mixed'] || 0);

            if (positive > negative && positive > neutral) dominantSentiment = 'Positive';
            else if (negative > positive && negative > neutral) dominantSentiment = 'Negative';
            else dominantSentiment = 'Neutral';


            return {
                aspect: item.name,
                count: item.count,
                sentiment: dominantSentiment,
                sentimentCounts: {
                    positive: positive,
                    negative: negative,
                    neutral: neutral
                }
            };
        });

        // Sort aspects by count (descending) and take top 5
        topAspects.sort((a, b) => b.count - a.count);
        const slicedAspects = topAspects.slice(0, 5);

        // Update or Create UserChart
        const updatedChart = await UserChart.findOneAndUpdate(
            { user: userId },
            {
                $set: {
                    sentimentOverview,
                    intentDistribution,
                    topAspects: slicedAspects,
                    lastUpdated: new Date()
                }
            },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        return updatedChart;

    } catch (err) {
        console.error("Sync error:", err);
        throw err;
    }
};

module.exports = { syncUserChart };
