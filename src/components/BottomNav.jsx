import React from 'react';
import { Users, MapPin, Search } from 'lucide-react';

export const BottomNav = ({ activeTab, setActiveTab, totalLocationsCount = 0 }) => {
  return (
    <nav className="bottom-nav">
      <button
        className={`bottom-tab ${activeTab === 'list' ? 'active' : ''}`}
        onClick={() => setActiveTab('list')}
      >
        <Users size={20} />
        <span>Characters</span>
      </button>

      <button
        className={`bottom-tab ${activeTab === 'locations' ? 'active' : ''}`}
        onClick={() => setActiveTab('locations')}
      >
        <div className="tab-icon-wrapper">
          <MapPin size={20} />
          {totalLocationsCount > 0 && (
            <span className="tab-badge">{totalLocationsCount}</span>
          )}
        </div>
        <span>Locations</span>
      </button>
    </nav>
  );
};
