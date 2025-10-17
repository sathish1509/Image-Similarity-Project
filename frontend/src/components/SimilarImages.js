import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { FiSearch, FiX } from 'react-icons/fi';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ImageGallery from './ImageGallery';

const SimilarImagesContainer = styled.div`
  margin-top: 2rem;
`;

const QueryImageContainer = styled.div`
  background-color: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.25rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const QueryImageWrapper = styled.div`
  max-width: 300px;
  margin: 0 auto;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const QueryImage = styled.img`
  width: 100%;
  display: block;
  border-radius: 8px;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: ${props => props.theme.colors.primary};
  font-size: 1rem;
  cursor: pointer;
  margin-bottom: 1.5rem;
  padding: 0.5rem 0;
  
  &:hover {
    text-decoration: underline;
  }
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${props => props.theme.colors.textLight};
`;

const ErrorState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #e74c3c;
  background-color: #fde8e8;
  border-radius: 8px;
  margin: 1rem 0;
`;

const SimilarImages = () => {
  const { imageId } = useParams();
  const navigate = useNavigate();
  const [queryImage, setQueryImage] = useState(null);
  const [similarImages, setSimilarImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSimilarImages = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch the query image details
        const imageResponse = await axios.get(`/api/images/${imageId}/`);
        setQueryImage(imageResponse.data);
        
        // Fetch similar images
        const similarResponse = await axios.get(`/api/images/${imageId}/similar/`);
        setSimilarImages(similarResponse.data);
      } catch (err) {
        console.error('Error fetching similar images:', err);
        setError('Failed to load similar images. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (imageId) {
      fetchSimilarImages();
    }
  }, [imageId]);

  const handleBack = () => {
    navigate(-1);
  };

  if (isLoading) {
    return (
      <SimilarImagesContainer>
        <BackButton onClick={handleBack}>
          <FiX /> Back to results
        </BackButton>
        <LoadingState>
          <p>Finding similar images...</p>
        </LoadingState>
      </SimilarImagesContainer>
    );
  }

  if (error) {
    return (
      <SimilarImagesContainer>
        <BackButton onClick={handleBack}>
          <FiX /> Back to results
        </BackButton>
        <ErrorState>
          <p>{error}</p>
        </ErrorState>
      </SimilarImagesContainer>
    );
  }

  return (
    <SimilarImagesContainer>
      <BackButton onClick={handleBack}>
        <FiX /> Back to results
      </BackButton>
      
      <QueryImageContainer>
        <SectionTitle>
          <FiSearch /> Search Results For:
        </SectionTitle>
        {queryImage && (
          <QueryImageWrapper>
            <QueryImage 
              src={queryImage.image} 
              alt={queryImage.title || 'Query image'}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/300?text=Image+Not+Found';
              }}
            />
          </QueryImageWrapper>
        )}
      </QueryImageContainer>

      <div>
        <SectionTitle>Similar Images</SectionTitle>
        {similarImages.length > 0 ? (
          <ImageGallery 
            images={similarImages.map(img => ({
              ...img.image,
              similarity: img.similarity_score
            }))} 
            showSearchButton={false}
          />
        ) : (
          <p>No similar images found.</p>
        )}
      </div>
    </SimilarImagesContainer>
  );
};

export default SimilarImages;
