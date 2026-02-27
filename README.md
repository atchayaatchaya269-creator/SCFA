# Smart Customer Feedback Analyzer (SCFA)

The **Smart Customer Feedback Analyzer (SCFA)** is an advanced full-stack platform designed to automate the extraction of insights from customer feedback using Artificial Intelligence. By integrating Natural Language Processing (NLP) with a robust web architecture, the system classifies sentiments, detects user intents, and performs aspect-based analysis on reviews.

## 🚀 Features
- **Aspect-Based Sentiment Analysis (ABSA)**: Automatically identifies and scores specific features like Quality, Delivery, and Price.
- **Intent Detection**: Categorizes feedback into *Query*, *Praise*, *Complaint*, or *Suggestion*.
- **Mixed Sentiment Engineering**: Specialized logic to handle contrastive reviews (e.g., "Love the product, but shipping was slow").
- **Dynamic Dashboard**: Real-time trend tracking and sentiment distribution visualization.
- **Enterprise Reporting**: Export insights to professional Word (DOCX) and Excel (XLSX) formats.

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, Recharts, Framer Motion
- **Backend**: Node.js, Express, MongoDB
- **ML Engine**: Python 3.10, Flask, Scikit-learn, TextBlob, NLTK

## 📦 Installation & Setup

### 1. ML Engine (Python)
```bash
cd ml_engine
# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
# Install dependencies
pip install -r requirements.txt
# Start the server
python app.py
```

### 2. Backend (Node.js)
```bash
cd backend
# Install dependencies
npm install
# Configure .env (Add MONGO_URI)
# Start the server
npm start
```

### 3. Frontend (React)
```bash
cd frontend
# Install dependencies
npm install
# Start dev server
npm run dev
```

## 📊 Project Structure
- `/frontend`: React application for the user and admin interface.
- `/backend`: Node.js API handling authentication and review storage.
- `/ml_engine`: Flask-based NLP service for sentiment and aspect extraction.
- `/ml_engine/models`: Pre-trained sentiment and intent classification models.

## 📄 License
This project is licensed under the ISC License.
