import { Link } from "react-router-dom";

function Logo() {
  return (
    <Link to="/ShopNGo/home" className="no-underline">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white px-5 py-3 shadow-[0_10px_30px_rgba(124,200,248,0.22)] transition-all hover:-translate-y-0.5">
        <div className="h-3 w-3 rounded-full bg-[#F9ABC8]" />
        <span className="text-2xl font-extrabold tracking-tight text-[#24324A]">
          ShopNGo
        </span>
      </div>
    </Link>
  );
}

export default Logo;