import Logo from "./Logo";
import SearchBar from "./SearchBar";
import Account from "./Account";
import Cart from "./Cart";
import { Link } from "react-router-dom";
import { FaHeart, FaUsers } from "react-icons/fa";

function Navbar() {
  return (
    <header className="relative z-[20000] flex flex-col overflow-visible">
      <div className="relative z-[20001] w-full bg-gradient-to-r from-[#F9ABC8] via-[#7CC8F8] to-[#9DDCFF] py-2 text-center text-sm font-semibold text-white">
        Free shipping on orders over $50 • Fresh deals added daily
      </div>

      <nav className="relative z-[20001] w-full overflow-visible border-b border-white/60 bg-[rgba(255,255,255,0.82)] px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 overflow-visible lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4 overflow-visible">
            <Logo />

            <div className="flex items-center gap-3 lg:hidden">
              <Link
                to="/about-us"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white text-[#24324A] shadow-[0_10px_25px_rgba(36,50,74,0.06)] transition-all hover:-translate-y-0.5"
                title="About Us"
              >
                <FaUsers className="h-4 w-4" />
              </Link>

              <Link
                to="/saved"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white text-[#24324A] shadow-[0_10px_25px_rgba(36,50,74,0.06)] transition-all hover:-translate-y-0.5"
              >
                <FaHeart className="h-4 w-4" />
              </Link>

              <Cart />
            </div>
          </div>

          <div className="flex-1 lg:mx-6">
            <SearchBar />
          </div>

          <div className="hidden items-center gap-3 overflow-visible lg:flex">
            <Account />

            <Link
              to="/about-us"
              className="flex items-center gap-2 rounded-full bg-white px-4 py-3 font-bold text-gray-900 shadow-[0_10px_25px_rgba(36,50,74,0.06)] transition-all hover:-translate-y-0.5 hover:text-[#2A75FF]"
            >
              <FaUsers className="h-5 w-5" />
              <span>About Us</span>
            </Link>

            <Link
              to="/saved"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-white text-[#24324A] shadow-[0_10px_25px_rgba(36,50,74,0.06)] transition-all hover:-translate-y-0.5"
            >
              <FaHeart className="h-4 w-4" />
            </Link>

            <Cart />
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;