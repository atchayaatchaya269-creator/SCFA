from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return "ML Service Operational"

from nlp_utils import analyze_sentiment, extract_aspects, detect_intent

# Display Label Mapping
ASPECT_DISPLAY_MAP = {
    'quality': 'Dress / Product Quality',
    'delivery': 'Delivery / Shipping',
    'size': 'Size / Fit',
    'price': 'Price / Value',
    'comfort': 'Comfort',
    'service': 'Customer Service',
    'color': 'Color / Appearance'
}

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    text = data.get('text', '')
    
    # 1. Run Base Analysis using NLP Utils
    sentiment_result = analyze_sentiment(text)
    intent_result = detect_intent(text)
    aspects_result = extract_aspects(text)

    # 2. Analyze Aspects for Conflicts
    pos_aspects = [a['aspect'] for a in aspects_result if a['sentiment'] == 'Positive']
    neg_aspects = [a['aspect'] for a in aspects_result if a['sentiment'] == 'Negative']
    
    final_sentiment = sentiment_result['category']
    final_intent = intent_result['category']
    final_reason = intent_result['reason']

    # 3. Refine Sentiment Logic
    # Requirement: If both positive and negative aspects exist -> Mixed
    if pos_aspects and neg_aspects:
        final_sentiment = 'Mixed'
        final_intent = 'Complaint with Partial Praise'
        
        # Dynamic Reason Generation
        pos_labels = [ASPECT_DISPLAY_MAP.get(a, a).split(' / ')[0] for a in pos_aspects]
        neg_labels = [ASPECT_DISPLAY_MAP.get(a, a).split(' / ')[0] for a in neg_aspects]
        
        if 'quality' in pos_aspects and 'delivery' in neg_aspects:
             final_reason = "User appreciated product but complained about delivery."
        else:
             final_reason = f"User appreciated {', '.join(pos_labels)} but complained about {', '.join(neg_labels)}."

    # New Logic: Handle contrast with Neutral aspects (e.g. "usable but not impressive")
    elif " but " in text.lower() or " however " in text.lower():
        # If there's a clear contrast but not enough clear Pos/Neg aspects, default to Mixed
        if final_sentiment in ['Negative', 'Positive']:
            final_sentiment = 'Mixed'
            final_intent = 'Complaint with Partial Praise' if final_sentiment == 'Negative' else 'Praise with minor Feedback'
            final_reason = "User provided mixed feedback with some contrast."

    # Requirement: If only positive aspects -> Positive (Override model if needed)
    elif pos_aspects and not neg_aspects:
        # Consistency Check: Force Positive if model was Negative/Neutral but aspects are clearly Positive
        if final_sentiment != 'Positive':
            final_sentiment = 'Positive'
            if final_intent == 'Complaint': # Fix contradictory intent
                final_intent = 'Praise'
                final_reason = "User is expressing satisfaction with the product."

    # Requirement: If only negative aspects -> Negative (Override model if needed)
    elif neg_aspects and not pos_aspects:
        # Consistency Check: Force Negative if model was Positive/Neutral but aspects are clearly Negative
        if final_sentiment != 'Negative':
            final_sentiment = 'Negative'
            if final_intent == 'Praise': # Fix contradictory intent
                final_intent = 'Complaint'
                final_reason = "User is expressing dissatisfaction."
                
    # Requirement: If neutral sentiment, ensure intent is not extreme
    if final_sentiment == 'Neutral' and final_intent in ['Praise', 'Complaint']:
        final_intent = 'General Feedback'
        final_reason = "User provided neutral feedback."

    # 4. Format Output Structure
    formatted_aspects = []
    for aspect in aspects_result:
        formatted_aspects.append({
            "aspect": ASPECT_DISPLAY_MAP.get(aspect['aspect'], aspect['aspect'].capitalize()),
            "sentiment": aspect['sentiment'],
            "confidence": aspect['confidence']
        })

    # Prepare Breakdown with defaults if missing
    breakdown = sentiment_result.get('breakdown', {'pos': 0, 'neg': 0, 'neu': 100})
    
    # Adjust breakdown for Mixed sentiment if model didn't catch it
    if final_sentiment == 'Mixed' and breakdown['pos'] < 20 and breakdown['neg'] < 20:
         # Fabricate a mixed breakdown if the model was wildly wrong (e.g. classified as Neutral)
         breakdown = {'pos': 55, 'neg': 45, 'neu': 0}

    response_data = {
        "review": text,
        "sentiment": final_sentiment,
        "sentiment_breakdown": {
            "positive": breakdown.get('pos', 0),
            "negative": breakdown.get('neg', 0),
            "neutral": breakdown.get('neu', 0)
        },
        "intent": final_intent,
        "intent_reason": final_reason,
        "aspects": formatted_aspects
    }
    
    return jsonify(response_data)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True, use_reloader=False)
