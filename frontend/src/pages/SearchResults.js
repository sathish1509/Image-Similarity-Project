import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { FiSearch, FiImage } from 'react-icons/fi';
import axios from 'axios';
import ImageGallery from '../components/ImageGallery';

const SearchResultsContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const SearchHeader = styled.div`
  margin-bottom: 2rem;
`;

const SearchTitle = styled.h1`
  font-size: 2rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const SearchQuery = styled.span`
  color: ${props => props.theme.colors.primary};
  font-weight: 600;
`;

const ResultCount = styled.p`
  color: ${props => props.theme.colors.textLight};
  margin-bottom: 1.5rem;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: ${props => props.theme.colors.textLight};
`;

const ErrorState = styled.div`
  text-align: center;
  padding: 2rem;
  background-color: #fde8e8;
  color: #e74c3c;
  border-radius: 8px;
  margin: 2rem 0;
`;

const SearchResults = () => {
  const location = useLocation();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Extract query parameters
  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('q') || '';
  const imageId = searchParams.get('imageId');

  useEffect(() => {
    const fetchSearchResults = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        let response;
        if (imageId) {
          // Search by image ID (similar images)
          response = await axios.get(`/api/images/${imageId}/similar/`);
          setSearchResults(response.data.map(item => item.image));
        } else if (query) {
          // Search by text query
          response = await axios.get(`/api/images/?search=${encodeURIComponent(query)}`);
          setSearchResults(response.data);
        } else {
          // No search criteria provided, show all images
          response = await axios.get('/api/images/');
          setSearchResults(response.data);
        }
      } catch (err) {
        console.error('Error fetching search results:', err);
        setError('Failed to load search results. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSearchResults();
  }, [query, imageId]);

  if (isLoading) {
    return (
      <SearchResultsContainer>
        <SearchHeader>
          <SearchTitle>
            <FiSearch /> Searching...
          </SearchTitle>
        </SearchHeader>
        <LoadingState>
          <p>Finding matching images...</p>
        </LoadingState>
      </SearchResultsContainer>
    );
  }

  if (error) {
    return (
      <SearchResultsContainer>
        <SearchHeader>
          <SearchTitle>Search Results</SearchTitle>
        </SearchHeader>
        <ErrorState>
          <p>{error}</p>
        </ErrorState>
      </SearchResultsContainer>
    );
  }

  return (
    <SearchResultsContainer>
      <SearchHeader>
        <SearchTitle>
          <FiSearch /> 
          {imageId ? (
            'Similar Images'
          ) : query ? (
            <>
              Results for: <SearchQuery>{query}</SearchQuery>
            </>
          ) : (
            'All Images'
          )}
        </SearchTitle>
        <ResultCount>
          Found {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}
        </ResultCount>
      </SearchHeader>

      {searchResults.length > 0 ? (
        <ImageGallery 
          images={searchResults} 
          title={imageId ? 'Similar Images' : 'Search Results'}
        />
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem', color: '#dee2e6' }}>
            <FiImage />
          </div>
          <h3>No images found</h3>
          <p style={{ color: '#6c757d' }}>
            {query 
              ? `No images match your search for "${query}"`
              : 'No images available. Try uploading some images first.'}
            }
          </p>
        </div>
      )}
    </SearchResultsContainer>
  );
};

export default SearchResults;
