import Logo from "./Logo";
import SearchBar from "./SearchBar";
import Account from "./Account";
import Cart from "./Cart";

function Navbar({ searchTerm, setSearchTerm, showFilters, setShowFilters }) {
  return (
    <nav className="navbar">
      <Logo />
      <SearchBar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
      />
      <Account />
      <Cart />
    </nav>
  );
}

export default Navbar;