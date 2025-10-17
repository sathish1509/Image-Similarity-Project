import React from 'react';
import styled from 'styled-components';
import { FiImage, FiSearch } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const GalleryContainer = styled.div`
  margin-top: 2rem;
`;

const GalleryTitle = styled.h2`
  font-size: 1.5rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
`;

const ImageCard = styled.div`
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  aspect-ratio: 1;
  background-color: #f8f9fa;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    
    .overlay {
      opacity: 1;
    }
  }
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

const Overlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
`;

const ActionButton = styled(Link)`
  color: white;
  background: ${props => props.theme.colors.primary};
  border: none;
  border-radius: 4px;
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  font-weight: 500;
  transition: background 0.2s ease;
  
  &:hover {
    background: ${props => props.theme.colors.secondary};
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem 1rem;
  color: ${props => props.theme.colors.textLight};
  background-color: #f8f9fa;
  border-radius: 8px;
  margin-top: 1rem;
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #dee2e6;
`;

const EmptyText = styled.p`
  margin: 0.5rem 0;
`;

const ImageGallery = ({ images = [], title = 'Recent Images', showSearchButton = true }) => {
  if (images.length === 0) {
    return (
      <GalleryContainer>
        <GalleryTitle>
          <FiImage /> {title}
        </GalleryTitle>
        <EmptyState>
          <EmptyIcon>
            <FiImage />
          </EmptyIcon>
          <h3>No images found</h3>
          <EmptyText>Upload some images to get started</EmptyText>
        </EmptyState>
      </GalleryContainer>
    );
  }

  return (
    <GalleryContainer>
      <GalleryTitle>
        <FiImage /> {title}
      </GalleryTitle>
      <Grid>
        {images.map((image) => (
          <ImageCard key={image.id}>
            <Image 
              src={image.image} 
              alt={image.title || 'Uploaded image'} 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/200?text=Image+Not+Found';
              }}
            />
            <Overlay className="overlay">
              {showSearchButton && (
                <ActionButton to={`/search?imageId=${image.id}`}>
                  <FiSearch /> Find Similar
                </ActionButton>
              )}
            </Overlay>
          </ImageCard>
        ))}
      </Grid>
    </GalleryContainer>
  );
};

export default ImageGallery;
