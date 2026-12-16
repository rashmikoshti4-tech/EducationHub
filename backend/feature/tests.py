from django.test import TestCase

# Create your tests here.
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class FeatureSecurityIDORTests(APITestCase):
    def setUp(self):
        # Create two test users if user model supports role/username/email
        user_fields = {f.name for f in User._meta.get_fields()}
        self.student_a = self._create_test_user("student_a", "a@test.com", "Pass@1234", role="STUDENT", fields=user_fields)
        self.student_b = self._create_test_user("student_b", "b@test.com", "Pass@1234", role="STUDENT", fields=user_fields)

    def _create_test_user(self, username, email, password, role, fields):
        kwargs = {"password": password}
        if "username" in fields:
            kwargs["username"] = username
        if "email" in fields:
            kwargs["email"] = email
        if "role" in fields:
            kwargs["role"] = role
        return User.objects.create_user(**kwargs)

    def test_student_cannot_access_other_student_early_warning_idor(self):
        self.client.force_authenticate(user=self.student_a)
        url = reverse("early-warning")
        res = self.client.get(f"{url}?student={self.student_b.id}")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_student_cannot_access_other_student_chatbot_data_idor(self):
        self.client.force_authenticate(user=self.student_a)
        url = reverse("chatbot")
        res = self.client.post(
            url,
            {"message": "show my attendance", "student_id": self.student_b.id},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_student_can_access_own_early_warning(self):
        self.client.force_authenticate(user=self.student_a)
        url = reverse("early-warning")
        res = self.client.get(f"{url}?student={self.student_a.id}")
        self.assertEqual(res.status_code, status.HTTP_200_OK)