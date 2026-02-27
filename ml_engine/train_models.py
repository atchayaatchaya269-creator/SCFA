import pandas as pd
import numpy as np
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
from sklearn.metrics import classification_report

# Configuration
DATA_FILE = 'data/final_womens_ecommerce_reviews_ready.csv'
MODELS_DIR = 'models'

# Ensure models directory exists
os.makedirs(MODELS_DIR, exist_ok=True)

def train_models():
    print(f"Loading data from {DATA_FILE}...")
    if not os.path.exists(DATA_FILE):
        print("Error: Data file not found!")
        return

    df = pd.read_csv(DATA_FILE)
    
    # Fill NaN values in clean_review just in case
    df['clean_review'] = df['clean_review'].fillna('')

    print(f"Data Loaded: {len(df)} rows")

    # --- 1. Train Sentiment Analysis (Logistic Regression) ---
    print("\n--- Training Sentiment Model (Logistic Regression) ---")
    X_sentiment = df['clean_review']
    y_sentiment = df['Sentiment']

    # Vectorizer for Sentiment
    tfidf_sentiment = TfidfVectorizer(max_features=5000, stop_words='english', ngram_range=(1,2))
    
    # Model
    logreg = LogisticRegression(max_iter=1000, class_weight='balanced')
    
    # Pipeline
    sentiment_pipeline = make_pipeline(tfidf_sentiment, logreg)
    
    # Split
    X_train_s, X_test_s, y_train_s, y_test_s = train_test_split(X_sentiment, y_sentiment, test_size=0.2, random_state=42)
    
    # Train
    sentiment_pipeline.fit(X_train_s, y_train_s)
    print("Sentiment Model Trained.")
    print("Accuracy:", sentiment_pipeline.score(X_test_s, y_test_s))
    
    # Save
    joblib.dump(sentiment_pipeline, os.path.join(MODELS_DIR, 'sentiment_model.pkl'))
    print("Sentiment Model Saved.")

    # --- 2. Train Intent Classification (Naive Bayes) ---
    print("\n--- Training Intent Model (Naive Bayes) ---")
    # Intent column is now available in the dataset
    if 'Intent' not in df.columns:
        print("Error: 'Intent' column not found in dataset!")
        return

    X_intent = df['clean_review']
    y_intent = df['Intent']

    # Vectorizer for Intent (CountVectorizer often works well for NB)
    count_vect_intent = CountVectorizer(max_features=3000, stop_words='english')
    
    # Model
    nb_model = MultinomialNB()
    
    # Pipeline
    intent_pipeline = make_pipeline(count_vect_intent, nb_model)
    
    # Split
    X_train_i, X_test_i, y_train_i, y_test_i = train_test_split(X_intent, y_intent, test_size=0.2, random_state=42)
    
    # Train
    intent_pipeline.fit(X_train_i, y_train_i)
    print("Intent Model Trained.")
    print("Accuracy:", intent_pipeline.score(X_test_i, y_test_i))
    
    # Save
    joblib.dump(intent_pipeline, os.path.join(MODELS_DIR, 'intent_model.pkl'))
    print("Intent Model Saved.")

    # --- 3. Aspect Extraction Helper (TF-IDF Dictionary) ---
    print("\n--- Preparing Aspect Extraction Resources ---")
    # We will use a global TF-IDF to find important words in the corpus vs specific documents
    tfidf_aspects = TfidfVectorizer(max_features=2000, stop_words='english')
    tfidf_aspects.fit(df['clean_review'])
    
    # Save the vectorizer to use its vocabulary later
    joblib.dump(tfidf_aspects, os.path.join(MODELS_DIR, 'aspect_vectorizer.pkl'))
    print("Aspect Vectorizer Saved.")

    print("\nAll models trained and saved successfully!")

if __name__ == "__main__":
    train_models()
