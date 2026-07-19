from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()

class CoachSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="coach_sessions")
    session_id = models.CharField(max_length=255, unique=True)
    messages = models.JSONField(default=list, blank=True)
    gap_map = models.JSONField(null=True, blank=True)
    turn_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Coach Session"
        verbose_name_plural = "Coach Sessions"

    def __str__(self):
        return f"{self.user.username} - {self.session_id}"
