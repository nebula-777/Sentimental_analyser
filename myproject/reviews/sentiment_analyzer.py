from textblob import TextBlob
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import re

class RestaurantSentimentAnalyzer:
    def __init__(self):
        self.vader = SentimentIntensityAnalyzer()
        
    def clean_text(self, text):
        text = text.lower()
        text = re.sub(r'http\S+', '', text)
        text = re.sub(r'[^a-zA-Z\s]', '', text)
        return text
    
    def analyze_review(self, text, rating=None):
        cleaned = self.clean_text(text)
        vader_scores = self.vader.polarity_scores(cleaned)
        
        if vader_scores['compound'] >= 0.05:
            sentiment = 'Positive'
            emoji = '😋'
            color = '#10b981'
        elif vader_scores['compound'] <= -0.05:
            sentiment = 'Negative'
            emoji = '😞'
            color = '#ef4444'
        else:
            sentiment = 'Neutral'
            emoji = '😐'
            color = '#f59e0b'
        
        predicted_rating = rating if rating else round((vader_scores['compound'] + 1) / 2 * 5, 1)
        
        return {
            'original_review': text,
            'sentiment': sentiment,
            'sentiment_emoji': emoji,
            'sentiment_color': color,
            'confidence': abs(vader_scores['compound']) * 100,
            'vader_scores': {
                'positive': round(vader_scores['pos'] * 100, 1),
                'negative': round(vader_scores['neg'] * 100, 1),
                'neutral': round(vader_scores['neu'] * 100, 1)
            },
            'predicted_rating': predicted_rating
        }

analyzer = RestaurantSentimentAnalyzer()