import os
import cv2
import numpy as np
from PIL import Image as PILImage

def process_image(image_path, target_size=(224, 224)):
    """
    Process an image for the model
    
    Args:
        image_path: Path to the image file
        target_size: Target size for the image (height, width)
        
    Returns:
        Processed image as a numpy array
    """
    try:
        # Read image using OpenCV
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Could not read image at {image_path}")
            
        # Convert from BGR to RGB (OpenCV uses BGR by default)
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Resize image
        img = cv2.resize(img, (target_size[1], target_size[0]))
        
        # Normalize pixel values to [0, 1]
        img = img.astype('float32') / 255.0
        
        return img
        
    except Exception as e:
        raise Exception(f"Error processing image {image_path}: {str(e)}")

def generate_embedding(image_array, model=None):
    """
    Generate embedding for an image using the provided model
    
    Args:
        image_array: Processed image as a numpy array
        model: Optional pre-trained model for generating embeddings
        
    Returns:
        Embedding vector as a numpy array
    """
    try:
        # If no model is provided, use a simple feature extractor as fallback
        if model is None:
            # Simple feature extraction (placeholder - in practice, use a pre-trained model)
            # This is just for demonstration - in a real application, you would use a proper model
            embedding = np.mean(image_array, axis=(0, 1))  # Average pooling
            return embedding / np.linalg.norm(embedding)  # L2 normalize
            
        # Use the provided model to generate embeddings
        # Example: embedding = model.predict(np.expand_dims(image_array, axis=0))[0]
        # For now, we'll use the placeholder implementation above
        embedding = np.mean(image_array, axis=(0, 1))
        return embedding / np.linalg.norm(embedding)
        
    except Exception as e:
        raise Exception(f"Error generating embedding: {str(e)}")

def save_embedding(image_id, embedding, model_version="v1"):
    """
    Save an embedding to the database
    
    Args:
        image_id: ID of the image
        embedding: Embedding vector to save
        model_version: Version of the model used to generate the embedding
    """
    from .models import ImageEmbedding, Image
    
    try:
        # Get the image instance
        image = Image.objects.get(pk=image_id)
        
        # Convert numpy array to list for JSON serialization
        if isinstance(embedding, np.ndarray):
            embedding = embedding.tolist()
            
        # Create or update the embedding
        ImageEmbedding.objects.update_or_create(
            image=image,
            defaults={
                'embedding': embedding,
                'model_version': model_version
            }
        )
        
        return True
        
    except Image.DoesNotExist:
        raise ValueError(f"Image with ID {image_id} does not exist")
    except Exception as e:
        raise Exception(f"Error saving embedding: {str(e)}")

def load_embeddings():
    """
    Load all image embeddings from the database
    
    Returns:
        Dictionary mapping image IDs to their embeddings
    """
    from .models import ImageEmbedding
    
    try:
        embeddings = {}
        for emb in ImageEmbedding.objects.all().select_related('image'):
            embeddings[emb.image_id] = {
                'embedding': np.array(emb.embedding),
                'model_version': emb.model_version,
                'image': emb.image
            }
        return embeddings
        
    except Exception as e:
        raise Exception(f"Error loading embeddings: {str(e)}")
