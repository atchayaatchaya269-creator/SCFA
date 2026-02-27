import pandas as pd
import os
from nlp_utils import analyze_sentiment

# Configuration
DATA_FILE = 'data/Womens Clothing E-Commerce Reviews.csv'

def map_rating_to_sentiment(rating):
    """
    Maps 1-5 star rating to Positive/Neutral/Negative.
    """
    if rating >= 4:
        return 'Positive'
    elif rating <= 2:
        return 'Negative'
    else:
        return 'Neutral'

def evaluate():
    # Check if file exists
    if not os.path.exists(DATA_FILE):
        print(f"Error: Dataset not found at {DATA_FILE}")
        print("Please download 'Womens Clothing E-Commerce Reviews.csv' from Kaggle and place it in 'ml_engine/data/'")
        return

    print(f"Loading dataset from {DATA_FILE}...")
    try:
        # Load dataset
        df = pd.read_csv(DATA_FILE)
        
        # Filter rows with missing review text
        df = df.dropna(subset=['Review Text'])
        
        print(f"Loaded {len(df)} reviews.")
        
        correct = 0
        total = 0
        
        print("Starting evaluation (this might take a moment)...")
        
        # Iterate over random sample to be faster (optional, here we do all)
        # using fewer for speed if needed: df.sample(1000)
        for _, row in df.iterrows():
            text = row['Review Text']
            true_rating = row['Rating']
            
            # Get Ground Truth
            true_sentiment = map_rating_to_sentiment(true_rating)
            
            # Get Prediction
            predicted_sentiment = analyze_sentiment(text)
            
            if predicted_sentiment == true_sentiment:
                correct += 1
            
            total += 1
            
            if total % 1000 == 0:
                print(f"Processed {total} reviews...")
        
        accuracy = (correct / total) * 100
        print(f"\nEvaluation Complete!")
        print(f"Total Reviews: {total}")
        print(f"Accuracy: {accuracy:.2f}%")
        
        # Basic Error Analysis
        print("\nNote: Low accuracy might be due to:")
        print("1. Sarcasm detection failure.")
        print("2. 'Neutral' (3-star) reviews being hard to classify.")
        print("3. TextBlob's simple lexicon-based approach.")
        
    except Exception as e:
        print(f"Error processing dataset: {e}")

if __name__ == "__main__":
    evaluate()
