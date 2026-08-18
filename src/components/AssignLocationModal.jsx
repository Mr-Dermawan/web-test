import React, { useState } from 'react';
import { X, MapPin, Plus, Check, AlertCircle } from 'lucide-react';
import { useLocation } from '../context/LocationContext';

export const AssignLocationModal = ({ character, onClose }) => {
  const { locations, assignCharacterToLocation, getCharacterAssignment, isLocationNameUnique } = useLocation();

  const currentAssignment = getCharacterAssignment(character.id);

  // 'existing' or 'new'
  const [mode, setMode] = useState(locations.length > 0 ? 'existing' : 'new');
  const [selectedLocationId, setSelectedLocationId] = useState(
    currentAssignment ? currentAssignment.locationId : (locations[0]?.id || '')
  );
  const [newLocationName, setNewLocationName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleNewNameChange = (e) => {
    const val = e.target.value;
    setNewLocationName(val);
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (mode === 'new') {
      if (!newLocationName || !newLocationName.trim()) {
        setErrorMessage('Location name cannot be empty.');
        return;
      }

      const cleanName = newLocationName.trim();
      if (!isLocationNameUnique(cleanName)) {
        setErrorMessage(`Location "${cleanName}" already exists! Location names must be unique.`);
        return;
      }

      const result = assignCharacterToLocation({
        characterId: character.id,
        characterData: character,
        newLocationName: cleanName,
      });

      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
    } else {
      if (!selectedLocationId) {
        setErrorMessage('Please select a location from the list.');
        return;
      }

      const result = assignCharacterToLocation({
        characterId: character.id,
        characterData: character,
        targetLocationId: selectedLocationId,
      });

      if (!result.success) {
        setErrorMessage(result.error);
        return;
      }
    }

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <MapPin className="modal-icon" size={22} />
            <h2>Assign Location</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="character-preview-banner">
            <img src={character.image} alt={character.name} className="preview-avatar" />
            <div>
              <h4 className="preview-name">{character.name}</h4>
              <p className="preview-sub">{character.species} • {character.status}</p>
            </div>
          </div>

          {currentAssignment && (
            <div className="current-assignment-notice">
              <AlertCircle size={16} />
              <span>
                Currently assigned to <strong>"{currentAssignment.locationName}"</strong>. Reassigning will move this character to the new location.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="assign-form">
            <div className="mode-switcher">
              {locations.length > 0 && (
                <button
                  type="button"
                  className={`mode-btn ${mode === 'existing' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('existing');
                    setErrorMessage('');
                  }}
                >
                  Select Existing ({locations.length})
                </button>
              )}
              <button
                type="button"
                className={`mode-btn ${mode === 'new' ? 'active' : ''}`}
                onClick={() => {
                  setMode('new');
                  setErrorMessage('');
                }}
              >
                <Plus size={14} />
                Create New Location
              </button>
            </div>

            {mode === 'existing' && locations.length > 0 ? (
              <div className="location-radio-list">
                {locations.map((loc) => (
                  <label 
                    key={loc.id} 
                    className={`location-radio-item ${selectedLocationId === loc.id ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="locationSelect"
                      value={loc.id}
                      checked={selectedLocationId === loc.id}
                      onChange={() => setSelectedLocationId(loc.id)}
                    />
                    <div className="radio-content">
                      <span className="loc-radio-name">{loc.name}</span>
                      <span className="loc-radio-count">{loc.characterIds.length} Character(s)</span>
                    </div>
                    {selectedLocationId === loc.id && <Check size={18} className="check-icon" />}
                  </label>
                ))}
              </div>
            ) : (
              <div className="form-group">
                <label htmlFor="newLocationInput" className="form-label">
                  New Unique Location Name <span className="required-star">*</span>
                </label>
                <input
                  id="newLocationInput"
                  type="text"
                  className={`form-input ${errorMessage ? 'input-error' : ''}`}
                  placeholder="e.g. Citadel Alpha, Earth C-137 Base, Gazorpazorp Hub..."
                  value={newLocationName}
                  onChange={handleNewNameChange}
                  autoFocus
                />
                <span className="form-hint">Must be a unique name not previously created.</span>
              </div>
            )}

            {errorMessage && (
              <div className="error-alert">
                <AlertCircle size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Assign Character
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
