import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";

function Cart() {
  const { getTotalItems } = useCart();
  const itemCount = getTotalItems();

  return (
    <Link
      to="/cart"
      className="relative flex items-center gap-2 rounded-full border border-white/70 bg-white px-4 py-3 text-[#24324A] shadow-[0_10px_25px_rgba(36,50,74,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(36,50,74,0.10)]"
    >
      <div className="relative text-[#24324A]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>

        {itemCount > 0 && (
          <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#F9ABC8] text-[11px] font-bold text-white">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </div>

      <span className="hidden sm:inline font-bold">Cart</span>
    </Link>
  );
}

export default Cart;