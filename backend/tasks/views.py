from django.db import DatabaseError, connection
from rest_framework import status, viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Task
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    """API endpoint for creating, viewing, updating, and deleting tasks."""

    serializer_class = TaskSerializer

    def get_queryset(self):
        queryset = Task.objects.all()
        status_filter = self.request.query_params.get('status', '').strip().lower()
        if status_filter == 'active':
            return queryset.filter(is_completed=False)
        if status_filter == 'completed':
            return queryset.filter(is_completed=True)

        is_completed_param = self.request.query_params.get('is_completed', '').strip().lower()
        if is_completed_param in ('true', '1'):
            return queryset.filter(is_completed=True)
        if is_completed_param in ('false', '0'):
            return queryset.filter(is_completed=False)

        return queryset


@api_view(['GET'])
def health_check(request):
    """Return service and database health status."""
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        return Response(
            {'status': 'ok', 'database': 'ok'},
            status=status.HTTP_200_OK,
        )
    except DatabaseError:
        return Response(
            {'status': 'error', 'database': 'unavailable'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
