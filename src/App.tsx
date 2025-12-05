import { useState } from 'react';
import Navigation from './components/Navigation';
import Chatbot from './components/Chatbot';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import FacilitiesPage from './pages/FacilitiesPage';

type Page = 'home' | 'map' | 'facilities';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'map':
        return <MapPage />;
      case 'facilities':
        return <FacilitiesPage />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      {renderPage()}
      <Chatbot />
    </div>
  );
}

export default App;
