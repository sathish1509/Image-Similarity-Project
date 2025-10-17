import React, { useState } from 'react';
import styled from 'styled-components';
import { FiUpload, FiSearch } from 'react-icons/fi';
import ImageUpload from '../components/ImageUpload';
import ImageGallery from '../components/ImageGallery';
import { useImageContext } from '../context/ImageContext';

const HomeContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const HeroSection = styled.section`
  text-align: center;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 1rem;
`;

const Subtitle = styled.p`
  font-size: 1.25rem;
  color: ${props => props.theme.colors.textLight};
  margin-bottom: 2rem;
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`;

const UploadSection = styled.div`
  background-color: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
`;

const FeatureCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  }
`;

const FeatureIcon = styled.div`
  font-size: 2.5rem;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 1rem;
`;

const FeatureTitle = styled.h3`
  font-size: 1.25rem;
  margin-bottom: 0.75rem;
  color: ${props => props.theme.colors.text};
`;

const FeatureDescription = styled.p`
  color: ${props => props.theme.colors.textLight};
  font-size: 0.95rem;
  line-height: 1.6;
`;

const Home = () => {
  const { uploadedImage, similarImages } = useImageContext();
  const [recentImages, setRecentImages] = useState([]);

  const handleUploadComplete = (image) => {
    // Add the newly uploaded image to the recent images list
    setRecentImages(prev => [image, ...prev].slice(0, 8)); // Keep only the 8 most recent
  };

  return (
    <HomeContainer>
      <HeroSection>
        <Title>Find Visually Similar Images</Title>
        <Subtitle>
          Upload an image to find similar ones in our collection using advanced computer vision and deep learning.
        </Subtitle>
      </HeroSection>

      <UploadSection>
        <SectionTitle>
          <FiUpload /> Upload an Image
        </SectionTitle>
        <ImageUpload onUploadComplete={handleUploadComplete} />
      </UploadSection>

      {uploadedImage && (
        <div style={{ marginBottom: '3rem' }}>
          <SectionTitle>
            <FiSearch /> Similar Images Found
          </SectionTitle>
          <ImageGallery 
            images={[uploadedImage, ...similarImages.map(sim => sim.image)]} 
            title="Search Results"
          />
        </div>
      )}

      {recentImages.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <SectionTitle>Recently Uploaded</SectionTitle>
          <ImageGallery 
            images={recentImages} 
            title="Recent Uploads"
          />
        </div>
      )}

      <FeaturesGrid>
        <FeatureCard>
          <FeatureIcon>🔍</FeatureIcon>
          <FeatureTitle>Smart Search</FeatureTitle>
          <FeatureDescription>
            Our AI-powered search finds visually similar images based on content, not just metadata.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureIcon>⚡</FeatureIcon>
          <FeatureTitle>Lightning Fast</FeatureTitle>
          <FeatureDescription>
            Get results in seconds with our optimized image processing pipeline.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureIcon>🔒</FeatureTitle>
          <FeatureTitle>Secure & Private</FeatureTitle>
          <FeatureDescription>
            Your images are processed securely and never shared with third parties.
          </FeatureDescription>
        </FeatureCard>
      </FeaturesGrid>
    </HomeContainer>
  );
};

export default Home;
