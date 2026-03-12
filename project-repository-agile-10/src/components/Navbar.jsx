import Logo from "./Logo";
import SearchBar from "./SearchBar";
import Account from "./Account";
import Cart from "./Cart";

function Navbar(props) {
  return (
    <nav className="navbar">
      <Logo />
      <SearchBar {...props} />
      <Account />
      <Cart />
    </nav>
  );
}

export default Navbar;