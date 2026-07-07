from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .sentiment_analyzer import analyzer

def index(request):
    return render(request, 'reviews/index.html')

def analyze_review(request):
    if request.method == 'POST':
        review_text = request.POST.get('review', '')
        if review_text:
            result = analyzer.analyze_review(review_text)
            return render(request, 'reviews/analyze.html', {'result': result})
    return render(request, 'reviews/index.html')

@csrf_exempt
def api_analyze(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            review_text = data.get('review', '')
            if review_text:
                result = analyzer.analyze_review(review_text)
                return JsonResponse({'success': True, 'result': result})
            return JsonResponse({'success': False, 'error': 'No review text provided'})
        except Exception as e:
            return JsonResponse({'success': False, 'error': str(e)})
    return JsonResponse({'success': False, 'error': 'Invalid request method'})

def dashboard(request):
    return render(request, 'reviews/dashboard.html')