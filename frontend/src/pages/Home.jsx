import React from 'react';
import { Link } from 'react-router-dom';
import { FaChartLine, FaRobot, FaUsers } from 'react-icons/fa';

const Home = () => {
    return (
        <div className="home-page">
            <section className="hero-section">
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <h1>Smart Customer Feedback Analyzer</h1>
                    <p>Unlock actionable insights from your customer feedback with AI-powered sentiment analysis and trend tracking.</p>

                </div>
            </section>

            <section className="features-preview">
                <div className="feature-card">
                    <FaRobot className="feature-icon" />
                    <h3>AI Analysis</h3>
                    <p>Automatically detect sentiment and intent from reviews.</p>
                </div>
                <div className="feature-card">
                    <FaChartLine className="feature-icon" />
                    <h3>Trend Tracking</h3>
                    <p>Visualize feedback trends over time with dynamic charts.</p>
                </div>
                <div className="feature-card">
                    <FaUsers className="feature-icon" />
                    <h3>User Insights</h3>
                    <p>Understand your user base with detailed segmentation.</p>
                </div>
            </section>
        </div>
    );
};

export default Home;
