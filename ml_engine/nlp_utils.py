import os
import joblib
import numpy as np
from textblob import TextBlob

# Configuration
MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')

# Load Models (Global to avoid reloading on every request)
print("Loading ML Models...")
try:
    sentiment_model = joblib.load(os.path.join(MODELS_DIR, 'sentiment_model.pkl'))
    intent_model = joblib.load(os.path.join(MODELS_DIR, 'intent_model.pkl'))
    aspect_vectorizer = joblib.load(os.path.join(MODELS_DIR, 'aspect_vectorizer.pkl'))
    print("Models loaded successfully.")
except Exception as e:
    print(f"Error loading models: {e}")
    sentiment_model = None
    intent_model = None
    aspect_vectorizer = None

# Aspect Keyword Mapping
ASPECT_MAP = {
    'size': ['size', 'fit', 'small', 'large', 'tight', 'loose', 'xs', 'xl', 'length', 'dimensions', 'width'],
    'quality': ['quality', 'material', 'fabric', 'cotton', 'polyester', 'silk', 'texture', 'wash', 'wear', 'dress', 'shirt', 'pants', 'clothes', 'product', 'item', 'usable', 'impressive', 'performance', 'made', 'build'],
    'comfort': ['comfort', 'comfortable', 'soft', 'itchy', 'hard', 'rough', 'feel', 'wearable'],
    'price': ['price', 'cost', 'cheap', 'expensive', 'value', 'worth', 'deal', 'bargain', 'affordable'],
    'delivery': ['delivery', 'shipping', 'arrive', 'package', 'box', 'late', 'delayed', 'time', 'fast', 'slow', 'speed'],
    'service': ['service', 'support', 'return', 'refund', 'exchange', 'customer', 'staff', 'help'],
    'color': ['color', 'colour', 'shade', 'hue', 'dye', 'pigment', 'bright', 'dark', 'light', 'fade', 'faded', 'pattern', 'print', 'look', 'appearance']
}

def analyze_sentiment(text):
    if not text:
        return {"category": "Neutral", "confidence": 0.0, "breakdown": {"pos": 0, "neg": 0, "neu": 100}}
    
    result = {
        "category": "Neutral",
        "confidence": 0.0,
        "breakdown": {"pos": 0, "neg": 0, "neu": 0}
    }

    try:
        # 1. Use Helper (TextBlob) for breakdown if model doesn't support proba or as auxiliary
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        
        # Approximate breakdown based on polarity (heuristic)
        # This is a fallback/enhancement. 
        # Ideally, we use model.predict_proba()
        
        predicted_category = "Neutral"
        if sentiment_model:
            predicted_category = sentiment_model.predict([text])[0]
            
            # Try to get probabilities
            if hasattr(sentiment_model, "predict_proba"):
                probs = sentiment_model.predict_proba([text])[0]
                classes = sentiment_model.classes_
                
                # Map classes to breakdown
                for i, cls in enumerate(classes):
                    cls_lower = str(cls).lower()
                    score = round(probs[i] * 100, 1)
                    if 'pos' in cls_lower:
                        result['breakdown']['pos'] = score
                    elif 'neg' in cls_lower:
                        result['breakdown']['neg'] = score
                    elif 'neu' in cls_lower:
                        result['breakdown']['neu'] = score
                        
                result['confidence'] = round(max(probs) * 100, 1)
            else:
                # Fallback if no predict_proba
                result['confidence'] = 90.0 # Placeholder
                if predicted_category == 'Positive':
                    result['breakdown'] = {"pos": 90, "neg": 5, "neu": 5}
                elif predicted_category == 'Negative':
                    result['breakdown'] = {"pos": 5, "neg": 90, "neu": 5}
                else:
                    result['breakdown'] = {"pos": 10, "neg": 10, "neu": 80}
        else:
             # Fallback to TextBlob if no model
            if polarity > 0.1:
                predicted_category = "Positive"
                result['breakdown']['pos'] = round((polarity + 1) * 50, 1)
            elif polarity < -0.1:
                predicted_category = "Negative"
                result['breakdown']['neg'] = round((1 - polarity) * 50, 1)
            else:
                predicted_category = "Neutral"

        result['category'] = predicted_category
        
        # Ensure breakdown sums to approx 100 (simple normalization if needed, skipping for now)
        
        return result

    except Exception as e:
        print(f"Sentiment Error: {e}")
        return {"category": "Neutral", "confidence": 0.0, "breakdown": {"pos": 0, "neg": 0, "neu": 100}}

def detect_intent(text):
    if not text:
        return {"category": "General", "reason": "No text provided"}
        
    text_lower = text.lower()
    intent_category = "General"
    reason = "Standard review statement."

    # Rule-based detections first
    query_keywords = ['?', 'how', 'what', 'when', 'where', 'can i', 'do you', 'is there']
    suggestion_keywords = ['should', 'could', 'would be better', 'suggest', 'recommend', 'wish']
    
    if any(k in text_lower for k in query_keywords):
        intent_category = "Query"
        reason = "User is asking a question about the product or service."
    elif any(k in text_lower for k in suggestion_keywords):
        intent_category = "Suggestion"
        reason = "User is providing a suggestion for improvement."
    elif intent_model:
        try:
            intent_category = intent_model.predict([text])[0]
        except:
            pass
            
    # Generate dynamic reason based on sentiment and content
    blob = TextBlob(text)
    
    # If the model predicted a generic "Complaint" or "Praise" or just "General", 
    # we should sanity check it against the text polarity, especially for short aspect snippets.
    # Also generate a reason if one is missing.
    
    if intent_category in ["General", "Complaint", "Praise"] or reason == "Standard review statement.":
        if blob.sentiment.polarity > 0.3:
            # If strongly positive, force Praise if it was General or Complaint
            if intent_category in ["General", "Complaint"]:
                intent_category = "Praise"
            reason = "User is expressing satisfaction."
            
        elif blob.sentiment.polarity < -0.3:
            # If strongly negative, force Complaint if it was General or Praise
            if intent_category in ["General", "Praise"]:
                intent_category = "Complaint"
            reason = "User is expressing dissatisfaction."
        
    # Check for mixed signals (common in "Mixed" sentiment)
        has_contrast = "but" in text_lower or "however" in text_lower
        
        # Also check for presence of both strong positive and negative words
        pos_words = ['good', 'great', 'love', 'perfect', 'excellent', 'fast', 'nice']
        neg_words = ['bad', 'hate', 'terrible', 'slow', 'late', 'poor', 'worst', 'broken']
        has_mixed_words = any(w in text_lower for w in pos_words) and any(w in text_lower for w in neg_words)
        
        if has_contrast or has_mixed_words:
            if blob.sentiment.polarity > 0.1:
                 intent_category = "Complaint with Praise"
                 reason = "User appreciated parts but had specific complaints."
            elif blob.sentiment.polarity < -0.1:
                 intent_category = "Complaint with Partial Praise"
                 reason = "User appreciated product but complained about delivery." if "delivery" in text_lower and ("dress" in text_lower or "product" in text_lower or "item" in text_lower) else "User complained but acknowledged some positive aspects."
            else:
                 # Neutral polarity but mixed words
                 intent_category = "Complaint with Partial Praise"
                 reason = "User provided specific mixed feedback."

    return {"category": intent_category, "reason": reason}

def extract_aspects(text):
    if not text:
        return []
    
    found_aspects = []
    text_lower = text.lower()
    
    # Simple dependency parsing or window-based sentiment could go here.
    # For now, we will use TextBlob to analyze the sentence containing the aspect.
    blob = TextBlob(text)
    
    # Identify aspects present
    param_aspects = set()
    
    # 1. Check ML/TF-IDF first if available
    if aspect_vectorizer:
        try:
            tfidf_matrix = aspect_vectorizer.transform([text])
            feature_names = aspect_vectorizer.get_feature_names_out()
            feature_index = tfidf_matrix.nonzero()[1]
            tfidf_scores = zip(feature_index, [tfidf_matrix[0, x] for x in feature_index])
            sorted_scores = sorted(tfidf_scores, key=lambda x: x[1], reverse=True)
            top_words = [feature_names[i] for i, score in sorted_scores[:5]]
            
            for word in top_words:
                for aspect, keywords in ASPECT_MAP.items():
                    if word in keywords:
                        param_aspects.add(aspect)
        except Exception as e:
            print(f"Aspect ML Error: {e}")

    # 2. Keyword fallback (Always run to ensure coverage)
    for aspect, keywords in ASPECT_MAP.items():
         if any(k in text_lower for k in keywords):
             param_aspects.add(aspect)

    # FILTERING: Exclude Price aspect if 'cheap' is used in quality context (e.g., "looks cheap")
    if 'price' in param_aspects and 'cheap' in text_lower:
        # Check if other price keywords exist (if so, keep it)
        other_price_keywords = [k for k in ASPECT_MAP['price'] if k != 'cheap']
        if not any(k in text_lower for k in other_price_keywords):
            # 'cheap' is the only price indicator. Check if it's used for quality.
            quality_context_phrases = ["feels cheap", "looks cheap", "seems cheap", "sounds cheap", "smells cheap"]
            if any(phrase in text_lower for phrase in quality_context_phrases):
                param_aspects.discard('price')
                 
    # 3. Analyze sentiment and intent for each found aspect
    for aspect in param_aspects:
        # Find relevant text segments
        keywords = ASPECT_MAP.get(aspect, [])
        aspect_segments = []
        
        for sent in blob.sentences:
            sent_str = str(sent)
            sent_lower = sent_str.lower()
            
            if any(k in sent_lower for k in keywords):
                if "but" in sent_lower:
                    # Split into clauses based on 'but'
                    clauses = sent_lower.split("but")
                    for clause in clauses:
                        if any(k in clause for k in keywords):
                            aspect_segments.append(clause)
                else:
                    aspect_segments.append(sent_str)
        
        aspect_sentiment = "Neutral"
        confidence = 0
        
        # Calculate sentiment based on isolated segments
        if aspect_segments:
            # Average polarity of relevant segments
            avg_polarity = np.mean([TextBlob(s).sentiment.polarity for s in aspect_segments])
            
            # Contextual Override for specific negative words
            # Join segments to check for negative context within the relevant parts
            text_lower_segment = " ".join(aspect_segments).lower()
            negative_context = ['late', 'delayed', 'slow', 'bad', 'poor', 'terrible', 'broken', 'damaged', 'worst', 'disappointed', 'awful']
            neutral_context = ['average', 'okay', 'ok', 'fine', 'decent', 'alright', 'fair', 'normal', 'standard', 'expected']
            
            # Special handling for "cheap" (TextBlob rates it Positive ~0.4, but usually Negative for quality)
            if "cheap" in text_lower_segment:
                # If aspect is quality/material, "cheap" is definitely negative
                if aspect == 'quality':
                    negative_context.append('cheap')
                # For other aspects, valid if it's "looks/feels cheap"
                elif any(phrase in text_lower_segment for phrase in ["feels cheap", "looks cheap", "seems cheap", "sound cheap"]):
                     negative_context.append('cheap')
            
            if any(w in text_lower_segment for w in negative_context):
                # Penalty to polarity 
                avg_polarity -= 0.5
            elif any(w in text_lower_segment for w in neutral_context):
                # Pull polarity closer to 0 for neutral words like "usable" or "okay"
                # If it was slightly positive, and has neutral words, don't let it be fully positive
                if avg_polarity > 0.0:
                    avg_polarity = min(avg_polarity, 0.05)
                # If it was slightly negative, and has neutral words, don't let it be fully negative
                elif avg_polarity < 0.0:
                    avg_polarity = max(avg_polarity, -0.05)
            
            # Explicitly check for contrast in the segment itself
            has_segment_contrast = "but" in text_lower_segment or "however" in text_lower_segment or "not" in text_lower_segment
            
            if avg_polarity > 0.1 and not has_segment_contrast:
                aspect_sentiment = "Positive"
                confidence = round((avg_polarity + 0.2) * 80 + 20, 1)
            elif avg_polarity < -0.1:
                aspect_sentiment = "Negative"
                confidence = round((abs(avg_polarity) + 0.2) * 80 + 20, 1)
            elif has_segment_contrast and abs(avg_polarity) < 0.4:
                # If there's a contrast and it's not strongly one way, mark as Neutral/Mixed
                aspect_sentiment = "Neutral"
                confidence = 60.0
            else:
                aspect_sentiment = "Neutral"
                confidence = 50.0
        
        # Detect intent specific to this aspect
        aspect_text = " ".join(aspect_segments) if aspect_segments else ""
        aspect_intent_result = detect_intent(aspect_text)
        
        found_aspects.append({
            "aspect": aspect,
            "sentiment": aspect_sentiment,
            "confidence": min(confidence, 99.9), # Cap at 99.9
            "intent": aspect_intent_result['category'],
            "intent_reason": aspect_intent_result['reason']
        })

    return found_aspects
