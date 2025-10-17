from rest_framework import serializers
from .models import Image, ImageEmbedding

class ImageSerializer(serializers.ModelSerializer):
    """
    Serializer for the Image model
    """
    class Meta:
        model = Image
        fields = ['id', 'title', 'description', 'image', 'upload_date', 'width', 'height', 'file_size']
        read_only_fields = ['id', 'upload_date', 'width', 'height', 'file_size']

class ImageUploadSerializer(serializers.ModelSerializer):
    """
    Serializer for image uploads
    """
    class Meta:
        model = Image
        fields = ['image', 'title', 'description']

class ImageEmbeddingSerializer(serializers.ModelSerializer):
    """
    Serializer for image embeddings
    """
    class Meta:
        model = ImageEmbedding
        fields = ['id', 'image', 'embedding', 'model_version', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

class SimilarImageSerializer(serializers.Serializer):
    """
    Serializer for similar images
    """
    image = ImageSerializer()
    similarity_score = serializers.FloatField()

    def to_representation(self, instance):
        """
        Override to handle both dict and object instances
        """
        if isinstance(instance, dict):
            return {
                'image': ImageSerializer(instance['image']).data,
                'similarity_score': instance['similarity_score']
            }
        return super().to_representation(instance)
