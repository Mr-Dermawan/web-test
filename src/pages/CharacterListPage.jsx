import React, { useState } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, RefreshCw, AlertTriangle } from 'lucide-react';
import { useQuery } from '../hooks/useQuery';
import { GET_CHARACTERS } from '../graphql/queries';
import { CharacterCard } from '../components/CharacterCard';

export const CharacterListPage = ({ onSelectCharacter }) => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');

  // Prepare filter object for GraphQL
  const filter = {};
  if (searchTerm.trim()) filter.name = searchTerm.trim();
  if (statusFilter) filter.status = statusFilter;
  if (genderFilter) filter.gender = genderFilter;

  const { loading, error, data, refetch } = useQuery(GET_CHARACTERS, {
    variables: {
      page,
      filter: Object.keys(filter).length > 0 ? filter : null,
    },
  });

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1); // reset to page 1 on new search
  };

  const handleStatusChange = (status) => {
    setStatusFilter((prev) => (prev === status ? '' : status));
    setPage(1);
  };

  const handleGenderChange = (gender) => {
    setGenderFilter((prev) => (prev === gender ? '' : gender));
    setPage(1);
  };

  const characters = data?.characters?.results || [];
  const info = data?.characters?.info || { pages: 1, count: 0 };

  return (
    <div className="page-container character-list-page">
      {/* Search and Filters Header */}
      <section className="search-filter-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="Search characters by name (e.g. Rick, Morty, Summer)..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
          {searchTerm && (
            <button 
              className="clear-search-btn"
              onClick={() => { setSearchTerm(''); setPage(1); }}
            >
              Clear
            </button>
          )}
        </div>

        <div className="filter-group">
          <div className="filter-row">
            <span className="filter-label"><Filter size={14} /> Status:</span>
            <div className="pill-filters">
              {['Alive', 'Dead', 'unknown'].map((status) => (
                <button
                  key={status}
                  className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => handleStatusChange(status)}
                >
                  {status === 'unknown' ? 'Unknown' : status}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-row">
            <span className="filter-label">Gender:</span>
            <div className="pill-filters">
              {['Male', 'Female', 'Genderless', 'unknown'].map((gender) => (
                <button
                  key={gender}
                  className={`filter-pill ${genderFilter === gender ? 'active' : ''}`}
                  onClick={() => handleGenderChange(gender)}
                >
                  {gender === 'unknown' ? 'Unknown' : gender}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content & Cards */}
      <section className="characters-content">
        <div className="results-meta">
          <h2>Multiverse Characters</h2>
          <span className="count-badge">
            {loading ? 'Fetching...' : `${info.count || characters.length} Found`}
          </span>
        </div>

        {loading && !data && (
          <div className="character-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="character-card-skeleton">
                <div className="skeleton-image"></div>
                <div className="skeleton-body">
                  <div className="skeleton-line title"></div>
                  <div className="skeleton-line text"></div>
                  <div className="skeleton-line text short"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="error-state">
            <AlertTriangle size={48} className="error-icon" />
            <h3>Failed to load characters</h3>
            <p>{error.message || 'No characters found matching your current filter criteria.'}</p>
            <button className="btn-primary" onClick={() => refetch()}>
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        )}

        {!loading && !error && characters.length === 0 && (
          <div className="empty-state">
            <div className="empty-portal-icon">🌌</div>
            <h3>No Characters Found</h3>
            <p>Try adjusting your search terms or filters to locate characters across dimensions.</p>
            <button 
              className="btn-secondary"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setGenderFilter('');
                setPage(1);
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {characters.length > 0 && (
          <div className="character-grid">
            {characters.map((char) => (
              <CharacterCard
                key={char.id}
                character={char}
                onSelectCharacter={onSelectCharacter}
              />
            ))}
          </div>
        )}

        {/* Pagination Bar */}
        {info.pages > 1 && (
          <div className="pagination-container">
            <button
              className="pagination-btn"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={18} /> Previous
            </button>

            <span className="pagination-info">
              Page <strong>{page}</strong> of <strong>{info.pages}</strong>
            </span>

            <button
              className="pagination-btn"
              disabled={page >= info.pages || loading}
              onClick={() => setPage((p) => Math.min(info.pages, p + 1))}
            >
              Next <ChevronRight size={18} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
