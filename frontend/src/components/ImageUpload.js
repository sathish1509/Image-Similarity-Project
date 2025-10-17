import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import styled from 'styled-components';
import { FiUpload, FiImage, FiX } from 'react-icons/fi';
import { useImageContext } from '../context/ImageContext';

const DropzoneContainer = styled.div`
  border: 2px dashed ${props => props.theme.colors.primary};
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: ${props => props.isDragActive ? 'rgba(52, 152, 219, 0.1)' : 'transparent'};
  margin-bottom: 1.5rem;
  
  &:hover {
    border-color: ${props => props.theme.colors.secondary};
  }
`;

const UploadIcon = styled.div`
  font-size: 3rem;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 1rem;
`;

const UploadText = styled.p`
  margin: 0.5rem 0;
  color: ${props => props.theme.colors.text};
`;

const FileInput = styled.input`
  display: none;
`;

const PreviewContainer = styled.div`
  position: relative;
  margin-top: 1rem;
  max-width: 100%;
  display: flex;
  justify-content: center;
`;

const PreviewImage = styled.img`
  max-width: 100%;
  max-height: 400px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  border-radius: 50%;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(0, 0, 0, 0.9);
    transform: scale(1.1);
  }
`;

const ImageUpload = ({ onUploadComplete }) => {
  const { uploadImage, isLoading } = useImageContext();
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback(acceptedFiles => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match('image.*')) {
      setError('Please upload an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size should be less than 5MB');
      return;
    }

    setError(null);
    setFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: 'image/*',
    multiple: false
  });

  const handleRemove = (e) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    
    try {
      const uploadedImage = await uploadImage(file);
      if (onUploadComplete) {
        onUploadComplete(uploadedImage);
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setError('Failed to upload image. Please try again.');
    }
  };

  return (
    <div>
      <DropzoneContainer {...getRootProps()} isDragActive={isDragActive}>
        <input {...getInputProps()} />
        {preview ? (
          <PreviewContainer>
            <PreviewImage src={preview} alt="Preview" />
            <RemoveButton onClick={handleRemove}>
              <FiX size={18} />
            </RemoveButton>
          </PreviewContainer>
        ) : (
          <>
            <UploadIcon>
              {isDragActive ? <FiImage /> : <FiUpload />}
            </UploadIcon>
            <UploadText>
              {isDragActive
                ? 'Drop the image here'
                : 'Drag & drop an image here, or click to select'}
            </UploadText>
            <UploadText style={{ fontSize: '0.9rem', color: '#7f8c8d' }}>
              Supports JPG, PNG, WEBP (Max 5MB)
            </UploadText>
          </>
        )}
      </DropzoneContainer>
      
      {error && (
        <div style={{ color: '#e74c3c', marginBottom: '1rem', textAlign: 'center' }}>
          {error}
        </div>
      )}
      
      {preview && (
        <button
          onClick={handleUpload}
          disabled={isLoading}
          style={{
            display: 'block',
            width: '100%',
            padding: '0.75rem',
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.7 : 1,
            transition: 'all 0.3s ease',
          }}
        >
          {isLoading ? 'Uploading...' : 'Upload Image'}
        </button>
      )}
    </div>
  );
};

export default ImageUpload;
