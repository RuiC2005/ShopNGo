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
    <form onSubmit={handleSearch} className="flex flex-1 relative w-full">
      <div className="flex w-full items-center overflow-hidden rounded-full border border-white/70 bg-white shadow-[0_12px_28px_rgba(36,50,74,0.08)] transition-all focus-within:-translate-y-0.5 focus-within:shadow-[0_16px_36px_rgba(124,200,248,0.20)]">
        <input
          className="w-full bg-transparent px-5 py-4 text-[15px] text-[#24324A] placeholder:text-[#8CA0B8] focus:outline-none"
          type="text"
          placeholder="Search products, brands, and categories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <button
          type="submit"
          className="mr-1.5 flex h-12 w-12 items-center justify-center rounded-full border-none bg-[#7CC8F8] text-white transition-all hover:bg-[#67bced]"
          aria-label="Search"
        >
          <FaSearch className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

export default SearchBar;