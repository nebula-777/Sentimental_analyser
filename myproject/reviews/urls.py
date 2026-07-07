from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('analyze/', views.analyze_review, name='analyze'),
    path('api/analyze/', views.api_analyze, name='api_analyze'),
    path('dashboard/', views.dashboard, name='dashboard'),
]