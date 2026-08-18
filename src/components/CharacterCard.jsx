import React from 'react';
import { MapPin, ChevronRight, User } from 'lucide-react';
import { useLocation } from '../context/LocationContext';

export const CharacterCard = ({ character, onSelectCharacter }) => {
  const { getCharacterAssignment } = useLocation();
  const assignment = getCharacterAssignment(character.id);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'alive':
        return 'status-alive';
      case 'dead':
        return 'status-dead';
      default:
        return 'status-unknown';
    }
  };

  return (
    <div 
      className="character-card" 
      onClick={() => onSelectCharacter(character.id)}
    >
      <div className="card-image-wrapper">
        <img 
          src={character.image} 
          alt={character.name} 
          className="card-image"
          loading="lazy" 
        />
        <div className={`status-badge ${getStatusColor(character.status)}`}>
          <span className="status-dot"></span>
          <span className="status-text">{character.status}</span>
        </div>

        {assignment && (
          <div className="custom-assigned-badge" title={`Assigned to ${assignment.locationName}`}>
            <MapPin size={12} />
            <span className="truncate">{assignment.locationName}</span>
          </div>
        )}
      </div>

      <div className="card-content">
        <h3 className="character-name" title={character.name}>{character.name}</h3>

        <div className="character-meta">
          <span className="meta-item">
            {character.species} {character.gender ? `• ${character.gender}` : ''}
          </span>
        </div>

        <div className="location-info">
          <span className="location-label">Origin:</span>
          <span className="location-value truncate">{character.origin?.name || 'Unknown'}</span>
        </div>

        <div className="card-action">
          <span className="view-detail-text">View Profile</span>
          <ChevronRight size={16} className="arrow-icon" />
        </div>
      </div>
    </div>
  );
};
