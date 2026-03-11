import { HiAdjustmentsHorizontal } from "react-icons/hi2";

function SearchBar({
  searchTerm,
  setSearchTerm,
  selectedColor,
  setSelectedColor,
  selectedSize,
  setSelectedSize,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  inStockOnly,
  setInStockOnly,
  sortOption,
  setSortOption,
}) {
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

      <div className="filter-hover-area">
        <button type="button" className="filters-button">
          <HiAdjustmentsHorizontal size={24} />
        </button>

        <div className="filters-popup">
          <div className="filter-group">
            <h3>Color</h3>
            <button type="button" onClick={() => setSelectedColor("All")}>All</button>
            <button type="button" onClick={() => setSelectedColor("Red")}>Red</button>
            <button type="button" onClick={() => setSelectedColor("Black")}>Black</button>
            <button type="button" onClick={() => setSelectedColor("Blue")}>Blue</button>
            <button type="button" onClick={() => setSelectedColor("White")}>White</button>
          </div>

          <div className="filter-group">
            <h3>Size</h3>
            <button type="button" onClick={() => setSelectedSize("All")}>All</button>
            <button type="button" onClick={() => setSelectedSize("S")}>S</button>
            <button type="button" onClick={() => setSelectedSize("M")}>M</button>
            <button type="button" onClick={() => setSelectedSize("L")}>L</button>
            <button type="button" onClick={() => setSelectedSize("XL")}>XL</button>
          </div>

          <div className="filter-group">
            <h3>Price</h3>

            <label>Min: ${minPrice}</label>
            <input
              type="range"
              min="0"
              max="1000"
              step="10"
              value={minPrice}
              onChange={(e) =>
                setMinPrice(Math.min(Number(e.target.value), maxPrice))
              }
            />

            <label>Max: ${maxPrice}</label>
            <input
              type="range"
              min="0"
              max="1000"
              step="10"
              value={maxPrice}
              onChange={(e) =>
                setMaxPrice(Math.max(Number(e.target.value), minPrice))
              }
            />
          </div>

          <div className="filter-group">
            <h3>Availability</h3>
            <button type="button" onClick={() => setInStockOnly(false)}>All</button>
            <button type="button" onClick={() => setInStockOnly(true)}>In Stock Only</button>
          </div>

          <div className="filter-group">
            <h3>Sort By</h3>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="default">Default</option>
              <option value="price-low-high">Price: Low to High</option>
              <option value="price-high-low">Price: High to Low</option>
              <option value="name-a-z">Name: A to Z</option>
              <option value="name-z-a">Name: Z to A</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchBar;