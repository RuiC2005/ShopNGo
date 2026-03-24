import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";

function Account() {
  const { user, role } = useAuthUser();
  const nav = useNavigate();

  async function handleSignOut() {
    await signOut(auth);
    nav("/");
  }

  return (
    <div className="relative group">
      <button
        className="flex items-center gap-3 rounded-full border border-white/70 bg-white px-3 py-2 text-[#24324A] shadow-[0_10px_25px_rgba(36,50,74,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(36,50,74,0.10)]"
        type="button"
        onClick={() => {
          nav(user ? "/account" : "/register");
        }}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FDECF3] text-[#24324A]">
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
              clipRule="evenodd"
            />
          </svg>
        </div>

        <div className="hidden sm:flex flex-col leading-tight text-left">
          {user ? (
            <>
              <div className="text-xs text-[#8CA0B8]">Hello, {user.email.split("@")[0]}</div>
              <span className="text-sm font-extrabold text-[#24324A]">Account</span>
            </>
          ) : (
            <>
              <div className="text-xs text-[#8CA0B8]">Hello, sign in</div>
              <span className="text-sm font-extrabold text-[#24324A]">Account</span>
            </>
          )}
        </div>
      </button>

      {user && (
        <div className="absolute right-0 top-full z-[9999] w-64 pt-3 opacity-0 invisible pointer-events-none transition-all duration-150 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto">
          <div className="overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_22px_50px_rgba(36,50,74,0.16)]">
            <Link
              className="block px-5 py-3.5 font-semibold text-[#24324A] transition-colors hover:bg-[#F8FBFF]"
              to="/account"
            >
              My ShopNGo Account
            </Link>

            <Link
              className="block border-t border-[#EEF4FA] px-5 py-3.5 font-semibold text-[#24324A] transition-colors hover:bg-[#F8FBFF]"
              to="/orders"
            >
              Order History
            </Link>

            {role === "buyer" && (
              <Link
                className="block border-t border-[#EEF4FA] px-5 py-3.5 font-semibold text-[#24324A] transition-colors hover:bg-[#F8FBFF]"
                to="/become-seller"
              >
                Become a Seller
              </Link>
            )}

            <button
              className="block w-full border-t border-[#EEF4FA] px-5 py-3.5 text-left font-semibold text-[#E16A8C] transition-colors hover:bg-[#FFF6F9]"
              onClick={handleSignOut}
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Account;