from django.db import models
import os
import uuid

def image_upload_path(instance, filename):
    ""
    Generate file path for new image
    """
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join('sample_images', filename)

class Image(models.Model):
    """
    Model to store image metadata
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to=image_upload_path)
    upload_date = models.DateTimeField(auto_now_add=True)
    width = models.PositiveIntegerField(default=0)
    height = models.PositiveIntegerField(default=0)
    file_size = models.PositiveIntegerField(default=0)
    
    def __str__(self):
        return f"{self.title or 'Untitled'} ({self.id})"
    
    def save(self, *args, **kwargs):
        """
        Override save to extract image metadata
        """
        if not self.title:
            self.title = os.path.basename(self.image.name)
        super().save(*args, **kwargs)

class ImageEmbedding(models.Model):
    """
    Model to store image embeddings
    """
    image = models.OneToOneField(Image, on_delete=models.CASCADE, related_name='embedding')
    embedding = models.JSONField(help_text="Stores the image embedding vector")
    model_version = models.CharField(max_length=50, default="v1")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Embedding for {self.image.title} ({self.model_version})"
