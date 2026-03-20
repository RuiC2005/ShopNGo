import { Link } from "react-router-dom";

function Logo() {
  return (
    <Link to="/ShopNGo/home" className="no-underline">
      <div className="bg-[#2A75FF] text-white font-bold text-2xl px-6 py-2.5 rounded-lg inline-block whitespace-nowrap shadow-sm hover:bg-blue-700 transition-colors">
        ShopNGo
      </div>
    </Link>
  );
}

export default Logo;