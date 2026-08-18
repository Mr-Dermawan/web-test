import React, { useState } from 'react';
import { 
  ArrowLeft, MapPin, Film, Globe, User, Dna, 
  Calendar, Trash2, Plus, Sparkles, RefreshCw, AlertTriangle 
} from 'lucide-react';
import { useQuery } from '../hooks/useQuery';
import { GET_CHARACTER_BY_ID } from '../graphql/queries';
import { useLocation } from '../context/LocationContext';
import { AssignLocationModal } from '../components/AssignLocationModal';

export const CharacterDetailPage = ({ characterId, onBack, onNavigateToLocation }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { getCharacterAssignment, removeCharacterFromLocation } = useLocation();

  const { loading, error, data, refetch } = useQuery(GET_CHARACTER_BY_ID, {
    variables: { id: characterId },
    skip: !characterId,
  });

  const character = data?.character;
  const assignment = characterId ? getCharacterAssignment(characterId) : null;

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'alive': return 'status-alive';
      case 'dead': return 'status-dead';
      default: return 'status-unknown';
    }
  };

  if (loading && !character) {
    return (
      <div className="page-container detail-page-loading">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Characters
        </button>
        <div className="detail-skeleton">
          <div className="skeleton-avatar"></div>
          <div className="skeleton-content">
            <div className="skeleton-line title"></div>
            <div className="skeleton-line text"></div>
            <div className="skeleton-line text"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !character) {
    return (
      <div className="page-container detail-page-error">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Characters
        </button>
        <div className="error-state">
          <AlertTriangle size={48} className="error-icon" />
          <h3>Character Not Found</h3>
          <p>{error?.message || 'Unable to retrieve character details from GraphQL API.'}</p>
          <button className="btn-primary" onClick={() => refetch()}>
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container character-detail-page">
      {/* Header Actions */}
      <div className="detail-nav">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Characters
        </button>
      </div>

      {/* Main Profile Hero Card */}
      <div className="detail-hero-card">
        <div className="hero-avatar-container">
          <img src={character.image} alt={character.name} className="hero-avatar" />
          <div className={`hero-status-tag ${getStatusColor(character.status)}`}>
            <span className="status-dot"></span>
            <span>{character.status}</span>
          </div>
        </div>

        <div className="hero-info">
          <div className="hero-header-text">
            <h1 className="detail-name">{character.name}</h1>
            <p className="detail-subtitle">
              <Dna size={16} className="icon-inline" /> {character.species} 
              {character.type ? ` (${character.type})` : ''} • {character.gender}
            </p>
          </div>

          {/* Custom User Location Assignment Box */}
          <div className="assignment-box">
            <div className="box-header">
              <span className="box-title">
                <MapPin size={18} className="icon-neon" /> Custom Location Assignment
              </span>
              {assignment && (
                <span className="assigned-tag">
                  <Sparkles size={14} /> Assigned
                </span>
              )}
            </div>

            {assignment ? (
              <div className="assignment-details">
                <div className="location-name-display">
                  <h3>{assignment.locationName}</h3>
                  <span className="assigned-date">
                    Assigned: {new Date(assignment.assignedAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="assignment-actions">
                  <button 
                    className="btn-accent"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Move to Different Location
                  </button>
                  
                  <button 
                    className="btn-danger-outline"
                    onClick={() => removeCharacterFromLocation(character.id)}
                    title="Remove from current location"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="unassigned-prompt">
                <p>This character has not been assigned to any custom location yet.</p>
                <button 
                  className="btn-primary assign-hero-btn"
                  onClick={() => setIsModalOpen(true)}
                >
                  <Plus size={18} /> Assign to Location
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid of Details: API Origin, Location & Episodes */}
      <div className="detail-grid">
        {/* Origin & Location Card */}
        <div className="detail-card">
          <div className="card-header-title">
            <Globe size={20} className="card-header-icon" />
            <h3>Canonical Origin & Location</h3>
          </div>

          <div className="info-list">
            <div className="info-item">
              <span className="info-label">Origin:</span>
              <div className="info-value">
                <p className="primary">{character.origin?.name || 'Unknown'}</p>
                {character.origin?.dimension && (
                  <p className="secondary">Dimension: {character.origin.dimension}</p>
                )}
              </div>
            </div>

            <div className="info-item">
              <span className="info-label">Last Known Location:</span>
              <div className="info-value">
                <p className="primary">{character.location?.name || 'Unknown'}</p>
                {character.location?.dimension && (
                  <p className="secondary">Dimension: {character.location.dimension}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Episodes Appearances Card */}
        <div className="detail-card">
          <div className="card-header-title">
            <Film size={20} className="card-header-icon" />
            <h3>Featured Episodes ({character.episode?.length || 0})</h3>
          </div>

          <div className="episodes-scroll-list">
            {character.episode && character.episode.length > 0 ? (
              character.episode.map((ep) => (
                <div key={ep.id} className="episode-pill-item">
                  <div className="ep-code">{ep.episode}</div>
                  <div className="ep-details">
                    <span className="ep-title">{ep.name}</span>
                    <span className="ep-date"><Calendar size={12} /> {ep.air_date}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-text">No episode information available.</p>
            )}
          </div>
        </div>
      </div>

      {/* Modal Dialog for Assigning Location */}
      {isModalOpen && (
        <AssignLocationModal
          character={character}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};
