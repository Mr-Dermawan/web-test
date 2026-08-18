import React, { useState } from 'react';
import { LocationProvider, useLocation } from './context/LocationContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';

import { CharacterListPage } from './pages/CharacterListPage';
import { CharacterDetailPage } from './pages/CharacterDetailPage';
import { CharacterByLocationPage } from './pages/CharacterByLocationPage';

const AppContent = () => {
  // Navigation tabs: 'list' | 'detail' | 'locations'
  const [activeTab, setActiveTab] = useState('list');
  const [selectedCharacterId, setSelectedCharacterId] = useState(null);
  const { locations } = useLocation();

  const handleSelectCharacter = (id) => {
    setSelectedCharacterId(id);
    setActiveTab('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    setActiveTab('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToCharacters = () => {
    setActiveTab('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        totalLocationsCount={locations.length}
      />

      <main className="main-content">
        {activeTab === 'list' && (
          <CharacterListPage onSelectCharacter={handleSelectCharacter} />
        )}

        {activeTab === 'detail' && (
          <CharacterDetailPage
            characterId={selectedCharacterId}
            onBack={handleBackToList}
            onNavigateToLocation={() => setActiveTab('locations')}
          />
        )}

        {activeTab === 'locations' && (
          <CharacterByLocationPage
            onSelectCharacter={handleSelectCharacter}
            onGoToCharacters={handleGoToCharacters}
          />
        )}
      </main>

      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        totalLocationsCount={locations.length}
      />

      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <LocationProvider>
      <AppContent />
    </LocationProvider>
  );
}
