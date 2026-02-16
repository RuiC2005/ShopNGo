import Logo from './Logo';
import SearchBar from './SearchBar';
import Account from './Account';
import Cart from "./Cart";

function Navbar() {
  return (
    <nav className="navbar">
      <Logo />
      <SearchBar />
      <Account />
      <Cart/>
    </nav>
  );
}

export default Navbar;
