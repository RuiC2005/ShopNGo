import Logo from "./Logo";
import SearchBar from "./SearchBar";
import Account from "./Account";
import Cart from "./Cart";
import { Link } from "react-router-dom";
import { FaHeart } from "react-icons/fa";

function Navbar({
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
    <header className="flex flex-col">
      {/* Top Blue Banner */}
      <div className="bg-[#2A75FF] text-white text-center py-2 text-sm font-medium w-full">
        Free shipping on orders over $50 | Limited time offer!
      </div>

      {/* Main Navbar */}
      <nav className="flex justify-between items-center py-4 px-8 bg-white border-b border-gray-200">
        <Logo />

        <div className="flex-1 max-w-[600px] mx-8">
          <SearchBar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedColor={selectedColor}
            setSelectedColor={setSelectedColor}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            minPrice={minPrice}
            setMinPrice={setMinPrice}
            maxPrice={maxPrice}
            setMaxPrice={maxPrice}
            inStockOnly={inStockOnly}
            setInStockOnly={setInStockOnly}
            sortOption={sortOption}
            setSortOption={setSortOption}
          />
        </div>

        <div className="flex items-center gap-6">
          <Account />
          
          <Link to="/saved" className="flex items-center text-gray-700 hover:text-[#2A75FF] transition-colors">
            <FaHeart className="w-6 h-6" />
          </Link>
          
          <Cart />
        </div>
      </nav>
    </header>
  );
}

export default Navbar;