import pandas as pd
import numpy as np
import re
import nltk
import matplotlib.pyplot as plt
import seaborn as sns
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.model_selection import train_test_split
import os

# Ensure NLTK resources are downloaded
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')
try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet')
try:
    nltk.data.find('corpora/omw-1.4')
except LookupError:
    nltk.download('omw-1.4')

# Configuration
INPUT_FILE = 'ml_engine/data/Womens Clothing E-Commerce Reviews.csv'
OUTPUT_FILE = 'ml_engine/data/clean_womens_ecommerce_reviews.csv'
PLOT_DIR = 'ml_engine/data/plots'

# Create plots directory if it doesn't exist
os.makedirs(PLOT_DIR, exist_ok=True)

class DataPreprocessor:
    def __init__(self, filepath):
        self.filepath = filepath
        self.df = None
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))
        
    def load_data(self):
        """Loads data and performs initial cleaning (nulls, duplicates)."""
        print(f"Loading data from {self.filepath}...")
        if not os.path.exists(self.filepath):
            raise FileNotFoundError(f"File not found: {self.filepath}")
            
        self.df = pd.read_csv(self.filepath)
        initial_count = len(self.df)
        
        # Drop rows with null Review Text
        self.df.dropna(subset=['Review Text'], inplace=True)
        
        # Remove duplicate reviews
        self.df.drop_duplicates(subset=['Review Text'], inplace=True)
        
        print(f"Removed {initial_count - len(self.df)} rows (Nulls/Duplicates). Remaining: {len(self.df)}")
        
    def clean_text(self, text):
        """
        Performs text cleaning:
        - Lowercase
        - Remove special chars/numbers
        - Remove extra spaces
        - Remove stopwords
        - Lemmatization
        """
        if not isinstance(text, str):
            return ""
            
        # 1. Lowercase
        text = text.lower()
        
        # 2. Remove special chars, punctuation, numbers
        text = re.sub(r'[^a-zA-Z\s]', '', text)
        
        # 3. Remove extra spaces
        text = re.sub(r'\s+', ' ', text).strip()
        
        # 4. Tokenization
        tokens = word_tokenize(text)
        
        # 5. Remove stopwords and Lemmatization
        clean_tokens = [self.lemmatizer.lemmatize(word) for word in tokens if word not in self.stop_words]
        
        return ' '.join(clean_tokens)

    def preprocess_text(self):
        """Applies text cleaning to the dataframe."""
        print("Cleaning and normalizing text...")
        self.df['clean_review'] = self.df['Review Text'].apply(self.clean_text)
        
    def create_sentiment_labels(self):
        """Maps ratings to sentiment labels."""
        print("Creating sentiment labels...")
        def map_sentiment(rating):
            if rating <= 2:
                return 'Negative'
            elif rating == 3:
                return 'Neutral'
            else:
                return 'Positive'
                
        self.df['Sentiment'] = self.df['Rating'].apply(map_sentiment)
        
    def extract_aspects(self):
        """Creates boolean columns for specific aspects."""
        print("Extracting aspects...")
        aspects = ['size', 'fit', 'quality', 'material', 'delivery', 'color', 'comfort']
        
        for aspect in aspects:
            # Simple keyword matching in cleaned text using regex for exact word match
            self.df[f'aspect_{aspect}'] = self.df['clean_review'].apply(lambda x: 1 if re.search(r'\b' + aspect + r'\b', x) else 0)
            
    def feature_engineering(self):
        """Creates TF-IDF and CountVector features and splits data."""
        print("Performing feature engineering...")
        
        # TF-IDF
        tfidf = TfidfVectorizer(max_features=1000)
        tfidf_matrix = tfidf.fit_transform(self.df['clean_review'])
        print(f"TF-IDF Matrix Shape: {tfidf_matrix.shape}")
        
        # CountVectorizer
        count_vec = CountVectorizer(max_features=1000)
        count_matrix = count_vec.fit_transform(self.df['clean_review'])
        print(f"CountVector Matrix Shape: {count_matrix.shape}")
        
        # Train-Test Split (80-20)
        X = self.df['clean_review']
        y = self.df['Sentiment']
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        print(f"Train Set: {len(X_train)}, Test Set: {len(X_test)}")
        
        return X_train, X_test, y_train, y_test

    def generate_visualizations(self):
        """Generates and saves summary plots."""
        print("Generating visualizations...")
        
        # 1. Sentiment Distribution
        plt.figure(figsize=(8, 6))
        sns.countplot(x='Sentiment', data=self.df, palette='viridis')
        plt.title('Sentiment Distribution')
        plt.savefig(f'{PLOT_DIR}/sentiment_distribution.png')
        plt.close()
        
        # 2. Word Frequency (Top 20)
        all_words = ' '.join(self.df['clean_review']).split()
        word_freq = pd.Series(all_words).value_counts().head(20)
        
        plt.figure(figsize=(12, 6))
        sns.barplot(x=word_freq.values, y=word_freq.index, palette='magma')
        plt.title('Top 20 Most Frequent Words')
        plt.savefig(f'{PLOT_DIR}/word_frequency.png')
        plt.close()
        
        print(f"Plots saved to {PLOT_DIR}")

    def save_data(self):
        """Saves the processed dataframe."""
        print(f"Saving processed data to {OUTPUT_FILE}...")
        self.df.to_csv(OUTPUT_FILE, index=False)
        print("Data successfully saved!")

    def run_pipeline(self):
        self.load_data()
        self.preprocess_text()
        self.create_sentiment_labels()
        self.extract_aspects()
        self.generate_visualizations()
        self.feature_engineering()
        self.save_data()
        
        # Summary Statistics
        print("\n--- Summary Statistics ---")
        print(self.df['Sentiment'].value_counts(normalize=True))
        
        print("\n--- Aspect Occurrence ---")
        aspect_cols = [col for col in self.df.columns if col.startswith('aspect_')]
        print(self.df[aspect_cols].sum())

if __name__ == "__main__":
    preprocessor = DataPreprocessor(INPUT_FILE)
    preprocessor.run_pipeline()
