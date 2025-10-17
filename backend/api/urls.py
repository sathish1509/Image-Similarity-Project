from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'images', views.ImageViewSet, basename='image')
router.register(r'embeddings', views.ImageEmbeddingViewSet, basename='embedding')

urlpatterns = [
    path('', include(router.urls)),
]
