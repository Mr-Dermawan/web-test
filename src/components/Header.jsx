import React from 'react';
import { Compass, MapPin, Users, Sparkles } from 'lucide-react';

export const Header = ({ activeTab, setActiveTab, totalLocationsCount = 0 }) => {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="header-brand" onClick={() => setActiveTab('list')}>
          <div className="portal-logo">
            <Sparkles className="portal-icon" size={24} />
          </div>
          <div className="brand-text">
            <h1 className="brand-title">RICK & MORTY</h1>
            <span className="brand-subtitle">PORTAL & LOCATION HUB</span>
          </div>
        </div>

        <nav className="desktop-nav">
          <button
            className={`nav-btn ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            <Users size={18} />
            <span>Characters List</span>
          </button>

          <button
            className={`nav-btn ${activeTab === 'locations' ? 'active' : ''}`}
            onClick={() => setActiveTab('locations')}
          >
            <MapPin size={18} />
            <span>By Location</span>
            {totalLocationsCount > 0 && (
              <span className="badge-count">{totalLocationsCount}</span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
