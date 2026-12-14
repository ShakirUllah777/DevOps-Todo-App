from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import TaskViewSet, health_check

router = DefaultRouter()
router.register('tasks', TaskViewSet, basename='task')

urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('', include(router.urls)),
]
