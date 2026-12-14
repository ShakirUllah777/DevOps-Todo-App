from unittest.mock import patch

from django.db import DatabaseError
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Task


class HealthCheckTests(APITestCase):
    def test_health_check_returns_ok(self):
        response = self.client.get(reverse('health-check'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'status': 'ok', 'database': 'ok'})

    def test_health_check_returns_503_on_database_error(self):
        with patch('tasks.views.connection.cursor', side_effect=DatabaseError('db down')):
            response = self.client.get(reverse('health-check'))
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data, {'status': 'error', 'database': 'unavailable'})


class TaskAPITests(APITestCase):
    def test_create_task_success(self):
        url = reverse('task-list')
        response = self.client.post(
            url,
            {'title': '  Learn Docker  ', 'description': 'Containerize Django API'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], 'Learn Docker')
        self.assertEqual(response.data['description'], 'Containerize Django API')
        self.assertFalse(response.data['is_completed'])
        self.assertEqual(Task.objects.count(), 1)

    def test_create_task_without_description(self):
        url = reverse('task-list')
        response = self.client.post(url, {'title': 'Write CI workflow'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['description'], '')

    def test_create_task_rejects_empty_title(self):
        url = reverse('task-list')
        for payload in ({'title': ''}, {'title': '   '}, {}):
            response = self.client.post(url, payload, format='json')
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Task.objects.count(), 0)

    def test_list_and_filter_tasks(self):
        Task.objects.create(title='Active task', is_completed=False)
        Task.objects.create(title='Completed task', is_completed=True)

        url = reverse('task-list')
        all_resp = self.client.get(url)
        self.assertEqual(all_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(all_resp.data), 2)

        active_resp = self.client.get(url, {'status': 'active'})
        self.assertEqual(active_resp.status_code, status.HTTP_200_OK)
        self.assertEqual([t['title'] for t in active_resp.data], ['Active task'])

        completed_resp = self.client.get(url, {'status': 'completed'})
        self.assertEqual(completed_resp.status_code, status.HTTP_200_OK)
        self.assertEqual([t['title'] for t in completed_resp.data], ['Completed task'])

    def test_retrieve_single_task(self):
        task = Task.objects.create(title='Inspect pod', description='kubectl get pods')
        response = self.client.get(reverse('task-detail', args=[task.id]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Inspect pod')

    def test_update_task_put_and_patch(self):
        task = Task.objects.create(title='Initial title', description='Old desc')
        url = reverse('task-detail', args=[task.id])

        put_resp = self.client.put(
            url,
            {
                'title': 'Updated title',
                'description': 'New desc',
                'is_completed': True,
            },
            format='json',
        )
        self.assertEqual(put_resp.status_code, status.HTTP_200_OK)
        task.refresh_from_db()
        self.assertEqual(task.title, 'Updated title')
        self.assertEqual(task.description, 'New desc')
        self.assertTrue(task.is_completed)

        patch_resp = self.client.patch(url, {'is_completed': False}, format='json')
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        task.refresh_from_db()
        self.assertFalse(task.is_completed)

    def test_update_task_rejects_empty_title(self):
        task = Task.objects.create(title='Valid title')
        url = reverse('task-detail', args=[task.id])
        response = self.client.put(url, {'title': '   '}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        task.refresh_from_db()
        self.assertEqual(task.title, 'Valid title')

    def test_delete_task(self):
        task = Task.objects.create(title='Temporary task')
        url = reverse('task-detail', args=[task.id])

        delete_resp = self.client.delete(url)
        self.assertEqual(delete_resp.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Task.objects.count(), 0)

        get_resp = self.client.get(url)
        self.assertEqual(get_resp.status_code, status.HTTP_404_NOT_FOUND)
