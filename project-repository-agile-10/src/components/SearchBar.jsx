import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";

function SearchBar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    if (!query.trim()) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <form onSubmit={handleSearch} className="flex flex-1 relative max-w-[1180px]">
      <div className="flex w-full items-center rounded-lg border border-gray-300 bg-gray-50 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
        <input
          className="w-full px-4 py-3 bg-transparent text-gray-900 focus:outline-none"
          type="text"
          placeholder="Search for products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        
        <button
          type="submit"
          className="bg-[#2A75FF] text-white border-none py-3.5 px-6 cursor-pointer flex items-center justify-center transition-colors hover:bg-blue-700"
          aria-label="Search"
        >
          <FaSearch className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}

export default SearchBar;