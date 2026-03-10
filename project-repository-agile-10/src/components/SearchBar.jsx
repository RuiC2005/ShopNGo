function SearchBar({ searchTerm, setSearchTerm, showFilters, setShowFilters }) {
  return (
    <div className="search-container">
      <div className="search-input-wrapper">
        <span className="search-icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>

        <input
          type="text"
          placeholder="Search products..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="filter-button"
        onClick={() => setShowFilters(!showFilters)}
      >
        Filters
      </button>
    </div>
  );
}

export default SearchBar;