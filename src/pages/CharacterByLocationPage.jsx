import React, { useState } from 'react';
import { MapPin, Users, Trash2, ArrowRight, Sparkles, UserMinus, Plus, Compass } from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import { CharacterCard } from '../components/CharacterCard';

export const CharacterByLocationPage = ({ onSelectCharacter, onGoToCharacters }) => {
  const { locations, deleteLocation, removeCharacterFromLocation } = useLocation();
  const [selectedLocationId, setSelectedLocationId] = useState(
    locations.length > 0 ? locations[0].id : null
  );

  // Fallback if selected location was deleted or changed
  const currentSelectedLocation = locations.find((l) => l.id === selectedLocationId) || locations[0] || null;

  // Characters assigned to current selected location
  const assignedCharactersObj = currentSelectedLocation?.characterCache || {};
  const assignedCharactersList = Object.values(assignedCharactersObj).filter(Boolean);

  return (
    <div className="page-container location-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <div className="portal-icon-wrap">
            <MapPin size={24} className="neon-icon" />
          </div>
          <div>
            <h2>Character By Location</h2>
            <p className="subtitle">
              Daftar lokasi yang telah didaftarkan dari halaman Detail Karakter beserta karakter di dalamnya.
            </p>
          </div>
        </div>

        {locations.length > 0 && (
          <button className="btn-secondary" onClick={onGoToCharacters}>
            <Plus size={16} /> Assign Karakter Lain
          </button>
        )}
      </div>

      {/* Tampilan Awal: Kosong jika belum ada lokasi yang didaftarkan */}
      {locations.length === 0 ? (
        <div className="empty-locations-state">
          <div className="empty-portal-circle">
            <Compass size={48} className="spin-slow" />
          </div>
          <h3>Belum Ada Lokasi Terdaftar</h3>
          <p>
            Halaman ini awalnya kosong. Buka halaman <strong>Characters List</strong>, pilih salah satu karakter untuk membuka <strong>Detail Character</strong>, lalu klik tombol <strong>"Assign to Location"</strong> untuk mendaftarkan nama lokasi baru.
          </p>
          <button className="btn-primary" onClick={onGoToCharacters}>
            Lihat List Karakter <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        /* Tampilan Berisi List Lokasi yang Sudah Didaftarkan */
        <div className="location-layout">
          {/* List Location yang Sudah Didaftarkan */}
          <aside className="locations-sidebar">
            <h3 className="sidebar-title">
              List Location ({locations.length})
            </h3>

            <div className="location-cards-list">
              {locations.map((loc) => {
                const isSelected = currentSelectedLocation?.id === loc.id;
                const charCount = loc.characterIds?.length || 0;

                return (
                  <div
                    key={loc.id}
                    className={`location-item-card ${isSelected ? 'active' : ''}`}
                    onClick={() => setSelectedLocationId(loc.id)}
                  >
                    <div className="loc-item-header">
                      <div className="loc-name-wrap">
                        <MapPin size={18} className="loc-pin" />
                        <h4 className="loc-name">{loc.name}</h4>
                      </div>
                      <button
                        className="delete-loc-btn"
                        title="Hapus lokasi"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Apakah Anda yakin ingin menghapus lokasi "${loc.name}"?`)) {
                            deleteLocation(loc.id);
                          }
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="loc-item-footer">
                      <span className="loc-count">
                        <Users size={14} /> {charCount} Karakter
                      </span>
                      <span className="created-date">
                        {new Date(loc.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* List Karakter yang Ada Pada Location Terpilih */}
          <main className="location-detail-view">
            {currentSelectedLocation ? (
              <>
                <div className="selected-loc-header">
                  <div>
                    <span className="active-label">Lokasi Terpilih</span>
                    <h2 className="selected-loc-name">
                      <Sparkles size={22} className="neon-sparkle" /> {currentSelectedLocation.name}
                    </h2>
                  </div>

                  <div className="loc-stats-badge">
                    <Users size={16} />
                    <span>{assignedCharactersList.length} Karakter</span>
                  </div>
                </div>

                {assignedCharactersList.length === 0 ? (
                  <div className="empty-state-card">
                    <p>Tidak ada karakter di lokasi "{currentSelectedLocation.name}".</p>
                    <button className="btn-secondary" onClick={onGoToCharacters}>
                      <Plus size={16} /> Assign Karakter Sekarang
                    </button>
                  </div>
                ) : (
                  <div className="character-grid">
                    {assignedCharactersList.map((char) => (
                      <div key={char.id} className="location-char-wrapper">
                        <CharacterCard
                          character={char}
                          onSelectCharacter={onSelectCharacter}
                        />
                        <button
                          className="remove-char-floating-btn"
                          title="Hapus dari lokasi"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeCharacterFromLocation(char.id);
                          }}
                        >
                          <UserMinus size={14} /> Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">
                <p>Pilih salah satu lokasi untuk melihat daftar karakter di dalamnya.</p>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
};
