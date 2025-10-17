import os
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models, applications
from tensorflow.keras import backend as K

class TripletNetwork:
    """
    Triplet Network for learning image embeddings
    """
    def __init__(self, input_shape=(224, 224, 3), embedding_size=128):
        """
        Initialize the Triplet Network
        
        Args:
            input_shape: Shape of input images (height, width, channels)
            embedding_size: Size of the output embedding vector
        """
        self.input_shape = input_shape
        self.embedding_size = embedding_size
        self.model = self._build_model()
        
    def _build_embedding_network(self):
        """
        Build the base network for generating embeddings
        """
        base_model = applications.MobileNetV2(
            input_shape=self.input_shape,
            include_top=False,
            weights='imagenet',
            pooling='avg'
        )
        
        # Freeze the base model layers
        base_model.trainable = False
        
        # Add custom layers on top
        inputs = tf.keras.Input(shape=self.input_shape)
        x = base_model(inputs, training=False)
        x = layers.Dense(512, activation='relu')(x)
        x = layers.BatchNormalization()(x)
        x = layers.Dropout(0.5)(x)
        outputs = layers.Dense(self.embedding_size)(x)
        
        return models.Model(inputs, outputs, name='embedding_network')
    
    def _build_model(self):
        """
        Build the complete Triplet Network
        """
        # Input layers for anchor, positive, and negative samples
        anchor_input = layers.Input(shape=self.input_shape, name='anchor_input')
        positive_input = layers.Input(shape=self.input_shape, name='positive_input')
        negative_input = layers.Input(shape=self.input_shape, name='negative_input')
        
        # Shared embedding network
        embedding_network = self._build_embedding_network()
        
        # Generate embeddings for all three inputs
        anchor_embedding = embedding_network(anchor_input)
        positive_embedding = embedding_network(positive_input)
        negative_embedding = embedding_network(negative_input)
        
        # Create the complete model
        triplet_model = models.Model(
            inputs=[anchor_input, positive_input, negative_input],
            outputs=[anchor_embedding, positive_embedding, negative_embedding],
            name='triplet_network'
        )
        
        return triplet_model
    
    def triplet_loss(self, y_true, y_pred, alpha=0.2):
        """
        Triplet loss function
        
        Args:
            y_true: True labels (not used in this implementation)
            y_pred: Tuple containing the three embeddings (anchor, positive, negative)
            alpha: Margin for the triplet loss
            
        Returns:
            Triplet loss value
        """
        anchor, positive, negative = y_pred[0], y_pred[1], y_pred[2]
        
        # Calculate Euclidean distances
        pos_dist = K.sum(K.square(anchor - positive), axis=-1)
        neg_dist = K.sum(K.square(anchor - negative), axis=-1)
        
        # Calculate triplet loss
        basic_loss = pos_dist - neg_dist + alpha
        loss = K.maximum(basic_loss, 0.0)
        
        return K.mean(loss)
    
    def compile(self, optimizer='adam', learning_rate=0.0001):
        """
        Compile the model with the specified optimizer and loss function
        """
        if isinstance(optimizer, str):
            if optimizer.lower() == 'adam':
                optimizer = tf.keras.optimizers.Adam(learning_rate=learning_rate)
            elif optimizer.lower() == 'rmsprop':
                optimizer = tf.keras.optimizers.RMSprop(learning_rate=learning_rate)
            else:
                optimizer = tf.keras.optimizers.SGD(learning_rate=learning_rate)
        
        self.model.compile(optimizer=optimizer, loss=self.triplet_loss)
    
    def train(self, generator, steps_per_epoch, epochs=10, validation_data=None, callbacks=None):
        """
        Train the Triplet Network
        """
        return self.model.fit(
            generator,
            steps_per_epoch=steps_per_epoch,
            epochs=epochs,
            validation_data=validation_data,
            callbacks=callbacks or []
        )
    
    def get_embedding_model(self):
        """
        Get the embedding model for generating embeddings
        """
        return self.model.get_layer('embedding_network')
    
    def save_weights(self, filepath, overwrite=True):
        """
        Save the model weights to a file
        """
        self.model.save_weights(filepath, overwrite=overwrite)
    
    def load_weights(self, filepath):
        """
        Load model weights from a file
        """
        self.model.load_weights(filepath)

def load_triplet_network(weights_path=None, input_shape=(224, 224, 3), embedding_size=128):
    """
    Load a pre-trained Triplet Network
    
    Args:
        weights_path: Path to the saved model weights
        input_shape: Shape of input images
        embedding_size: Size of the output embedding vector
        
    Returns:
        Pre-trained Triplet Network
    """
    model = TripletNetwork(input_shape=input_shape, embedding_size=embedding_size)
    model.compile()
    
    if weights_path and os.path.exists(weights_path):
        model.load_weights(weights_path)
    
    return model
