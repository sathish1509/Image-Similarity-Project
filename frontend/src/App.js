import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import GlobalStyles from './styles/GlobalStyles';
import theme from './styles/theme';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import Navbar from './components/Navbar';
import { ImageProvider } from './context/ImageContext';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <ImageProvider>
        <Router>
          <div className="app">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<SearchResults />} />
              </Routes>
            </main>
          </div>
        </Router>
      </ImageProvider>
    </ThemeProvider>
  );
}

export default App;
