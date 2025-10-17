import os
import json
import numpy as np
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.conf import settings
from django.db import transaction
from .models import Image, ImageEmbedding
from .serializers import ImageSerializer, ImageUploadSerializer, ImageEmbeddingSerializer, SimilarImageSerializer
from .image_utils import process_image, generate_embedding
from .triplet_network import TripletNetwork

class ImageViewSet(viewsets.ModelViewSet):
    """
    API endpoint for managing images
    """
    queryset = Image.objects.all().order_by('-upload_date')
    parser_classes = (MultiPartParser, FormParser)

    def get_serializer_class(self):
        if self.action == 'create':
            return ImageUploadSerializer
        return ImageSerializer

    def create(self, request, *args, **kwargs):
        """
        Upload and process a new image
        """
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            with transaction.atomic():
                image = serializer.save()
                
                # Process the image and generate embedding
                try:
                    # Process image (resize, normalize, etc.)
                    processed_img = process_image(image.image.path)
                    
                    # Generate embedding using the triplet network
                    embedding = generate_embedding(processed_img)
                    
                    # Save the embedding
                    ImageEmbedding.objects.create(
                        image=image,
                        embedding=embedding.tolist() if isinstance(embedding, np.ndarray) else embedding,
                        model_version="v1"
                    )
                    
                    # Update image metadata
                    image_serializer = ImageSerializer(image)
                    return Response(image_serializer.data, status=status.HTTP_201_CREATED)
                except Exception as e:
                    # Clean up the uploaded file if embedding generation fails
                    if hasattr(image, 'image') and os.path.exists(image.image.path):
                        os.remove(image.image.path)
                    image.delete()
                    return Response(
                        {"error": f"Failed to process image: {str(e)}"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def search_similar(self, request):
        """
        Search for similar images
        """
        if 'image' not in request.FILES:
            return Response(
                {"error": "No image file provided"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Process the uploaded image
            temp_file = request.FILES['image']
            temp_path = os.path.join(settings.MEDIA_ROOT, 'temp', temp_file.name)
            os.makedirs(os.path.dirname(temp_path), exist_ok=True)
            
            with open(temp_path, 'wb+') as destination:
                for chunk in temp_file.chunks():
                    destination.write(chunk)
            
            # Generate embedding for the query image
            processed_img = process_image(temp_path)
            query_embedding = generate_embedding(processed_img)
            
            # Clean up the temporary file
            if os.path.exists(temp_path):
                os.remove(temp_path)
            
            # Find similar images
            similar_images = self._find_similar_images(query_embedding)
            
            # Serialize the results
            serializer = SimilarImageSerializer(similar_images, many=True)
            return Response(serializer.data)
            
        except Exception as e:
            return Response(
                {"error": f"Error processing image: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def _find_similar_images(self, query_embedding, top_k=10):
        """
        Find similar images using cosine similarity
        """
        # Convert query embedding to numpy array if it's not already
        if not isinstance(query_embedding, np.ndarray):
            query_embedding = np.array(query_embedding)
        
        # Get all image embeddings from the database
        embeddings = ImageEmbedding.objects.all().select_related('image')
        
        similarities = []
        for emb in embeddings:
            # Calculate cosine similarity
            target_embedding = np.array(emb.embedding)
            similarity = np.dot(query_embedding, target_embedding) / (
                np.linalg.norm(query_embedding) * np.linalg.norm(target_embedding)
            )
            similarities.append({
                'image': emb.image,
                'similarity_score': float(similarity)
            })
        
        # Sort by similarity score in descending order
        similarities.sort(key=lambda x: x['similarity_score'], reverse=True)
        
        # Return top-k similar images
        return similarities[:top_k]

class ImageEmbeddingViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for viewing image embeddings
    """
    queryset = ImageEmbedding.objects.all()
    serializer_class = ImageEmbeddingSerializer
