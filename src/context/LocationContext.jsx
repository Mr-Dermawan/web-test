import React, { createContext, useContext, useState, useEffect } from 'react';

const LocationContext = createContext();

const STORAGE_KEY_LOCATIONS = 'rick_morty_custom_locations_v2';
const STORAGE_KEY_ASSIGNMENTS = 'rick_morty_character_assignments_v2';

export const LocationProvider = ({ children }) => {
  // locations: Array of { id, name, createdAt, characterIds: [...] }
  const [locations, setLocations] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOCATIONS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to parse locations from localStorage:', e);
      return [];
    }
  });

  // characterAssignments: Map of characterId -> { locationId, locationName }
  const [characterAssignments, setCharacterAssignments] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ASSIGNMENTS);
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      console.error('Failed to parse character assignments:', e);
      return {};
    }
  });

  const [toast, setToast] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOCATIONS, JSON.stringify(locations));
    } catch (e) {
      console.error('Failed to save locations:', e);
    }
  }, [locations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ASSIGNMENTS, JSON.stringify(characterAssignments));
    } catch (e) {
      console.error('Failed to save character assignments:', e);
    }
  }, [characterAssignments]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  /**
   * Helper to check if a location name already exists (case-insensitive)
   */
  const isLocationNameUnique = (name) => {
    if (!name || !name.trim()) return false;
    const clean = name.trim().toLowerCase();
    return !locations.some((loc) => loc.name.toLowerCase() === clean);
  };

  /**
   * Assign character to a location (either existing locationId or a new locationName)
   * Returns { success: boolean, error?: string }
   */
  const assignCharacterToLocation = ({ characterId, characterData, targetLocationId, newLocationName }) => {
    let targetLocId = targetLocationId;
    let targetLocName = '';

    const cleanCharId = String(characterId);

    // Creating a new location
    if (newLocationName && newLocationName.trim()) {
      const formattedName = newLocationName.trim();
      
      if (!isLocationNameUnique(formattedName)) {
        return { 
          success: false, 
          error: `Location name "${formattedName}" already exists! Location names must be unique.` 
        };
      }

      targetLocId = `loc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      targetLocName = formattedName;

      const newLoc = {
        id: targetLocId,
        name: formattedName,
        createdAt: new Date().toISOString(),
        characterIds: [cleanCharId],
        characterCache: { [cleanCharId]: characterData },
      };

      setLocations((prev) => [...prev, newLoc]);
    } 
    // Selected existing location
    else if (targetLocationId) {
      const existingLoc = locations.find((l) => l.id === targetLocationId);
      if (!existingLoc) {
        return { success: false, error: 'Selected location does not exist.' };
      }
      targetLocName = existingLoc.name;

      setLocations((prevLocations) =>
        prevLocations.map((loc) => {
          if (loc.id === targetLocationId) {
            const updatedCharIds = loc.characterIds.includes(cleanCharId)
              ? loc.characterIds
              : [...loc.characterIds, cleanCharId];
            
            return {
              ...loc,
              characterIds: updatedCharIds,
              characterCache: {
                ...loc.characterCache,
                [cleanCharId]: characterData || loc.characterCache?.[cleanCharId],
              },
            };
          }
          return loc;
        })
      );
    } else {
      return { success: false, error: 'Please select an existing location or enter a new unique name.' };
    }

    // Check if character was previously assigned to a different location, and remove them from old location
    const previousAssignment = characterAssignments[cleanCharId];
    if (previousAssignment && previousAssignment.locationId !== targetLocId) {
      setLocations((prevLocations) =>
        prevLocations.map((loc) => {
          if (loc.id === previousAssignment.locationId) {
            const updatedIds = loc.characterIds.filter((id) => id !== cleanCharId);
            const updatedCache = { ...loc.characterCache };
            delete updatedCache[cleanCharId];
            return {
              ...loc,
              characterIds: updatedIds,
              characterCache: updatedCache,
            };
          }
          return loc;
        })
      );
    }

    // Update assignment map
    setCharacterAssignments((prev) => ({
      ...prev,
      [cleanCharId]: {
        locationId: targetLocId,
        locationName: targetLocName,
        assignedAt: new Date().toISOString(),
      },
    }));

    showToast(`Character assigned to "${targetLocName}" successfully!`);
    return { success: true, locationName: targetLocName };
  };

  /**
   * Remove character from their assigned location
   */
  const removeCharacterFromLocation = (characterId) => {
    const cleanCharId = String(characterId);
    const assignment = characterAssignments[cleanCharId];

    if (!assignment) return;

    const { locationId, locationName } = assignment;

    // Remove from locations list
    setLocations((prevLocations) =>
      prevLocations.map((loc) => {
        if (loc.id === locationId) {
          const updatedIds = loc.characterIds.filter((id) => id !== cleanCharId);
          const updatedCache = { ...loc.characterCache };
          delete updatedCache[cleanCharId];
          return {
            ...loc,
            characterIds: updatedIds,
            characterCache: updatedCache,
          };
        }
        return loc;
      })
    );

    // Remove from assignment map
    setCharacterAssignments((prev) => {
      const copy = { ...prev };
      delete copy[cleanCharId];
      return copy;
    });

    showToast(`Removed character from "${locationName}"`, 'info');
  };

  /**
   * Delete an entire location and release all characters in it
   */
  const deleteLocation = (locationId) => {
    const targetLoc = locations.find((l) => l.id === locationId);
    if (!targetLoc) return;

    // Remove all assignments tied to this location
    const charIdsToRemove = targetLoc.characterIds || [];
    setCharacterAssignments((prev) => {
      const copy = { ...prev };
      charIdsToRemove.forEach((id) => {
        delete copy[id];
      });
      return copy;
    });

    // Remove location
    setLocations((prev) => prev.filter((l) => l.id !== locationId));
    showToast(`Location "${targetLoc.name}" deleted.`, 'info');
  };

  /**
   * Get location assignment info for a given character ID
   */
  const getCharacterAssignment = (characterId) => {
    return characterAssignments[String(characterId)] || null;
  };

  return (
    <LocationContext.Provider
      value={{
        locations,
        characterAssignments,
        assignCharacterToLocation,
        removeCharacterFromLocation,
        deleteLocation,
        getCharacterAssignment,
        isLocationNameUnique,
        toast,
        showToast,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
