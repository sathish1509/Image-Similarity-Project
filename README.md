# Image Similarity Project

A web application for finding visually similar images using deep learning.

## Setup

### Backend Setup
1. Create and activate a virtual environment:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
2. Install dependencies:
   ```
   pip install -r backend/requirements.txt
   ```
3. Run migrations:
   ```
   python backend/manage.py migrate
   ```
4. Start the development server:
   ```
   python backend/manage.py runserver
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```
   cd frontend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Start the development server:
   ```
   npm start
   ```

## Project Structure

- `backend/`: Django REST API
  - `api/`: Main application code
  - `database/`: Database models and migrations
  - `ml_models/`: Machine learning models and embeddings
  - `media/`: Uploaded images

- `frontend/`: React application
  - `src/components/`: Reusable UI components
  - `src/pages/`: Page components
  - `public/`: Static files
