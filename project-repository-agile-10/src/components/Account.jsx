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
        className="flex items-center gap-2 bg-transparent border-none cursor-pointer py-1.5 px-2 rounded-lg text-gray-900 transition-colors hover:bg-gray-100"
        type="button"
        onClick={() => {
          nav(user ? "/account" : "/register");
        }}
      >
        <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-gray-700 bg-white mr-1">
          <svg className="w-4 h-4 text-gray-700" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path></svg>
        </div>
        <div className="flex flex-col leading-tight text-left">
          {user ? (
            <>
              <div className="text-xs text-gray-500">Hello, {user.email.split('@')[0]}</div>
              <span className="font-extrabold text-sm text-gray-900">Account</span>
            </>
          ) : (
            <>
              <div className="text-xs text-gray-500">Hello, sign in</div>
              <span className="font-extrabold text-sm text-gray-900">Account</span>
            </>
          )}
        </div>
      </button>

      {/* Show dropdown only if logged in */}
      {user && (
        <div className="absolute top-full right-0 pt-2 w-64 z-[9999] opacity-0 invisible pointer-events-none transition-all duration-150 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto">
          <div className="bg-white border border-gray-200 rounded-xl shadow-[0_16px_40px_rgba(0,0,0,0.12)] overflow-hidden -translate-y-1.5 transition-transform duration-150 group-hover:translate-y-0">
            <Link className="block px-3.5 py-3 no-underline text-gray-900 font-semibold bg-white border-none w-full text-left cursor-pointer transition-colors hover:bg-gray-50" to="/account">
              My ShopNGo Account
            </Link>

            <Link className="block px-3.5 py-3 no-underline text-gray-900 font-semibold bg-white border-t border-gray-100 w-full text-left cursor-pointer transition-colors hover:bg-gray-50" to="/orders">
              Order History
            </Link>

            {/*ONLY show if role is buyer */}
            {role === "buyer" && (
              <Link
                className="block px-3.5 py-3 no-underline text-gray-900 font-semibold bg-white border-none w-full text-left cursor-pointer transition-colors hover:bg-gray-50"
                to="/become-seller"
              >
                Become a Seller
              </Link>
            )}

            <div className="h-px bg-gray-200" />

            <button
              className="block px-3.5 py-3 no-underline text-red-600 font-semibold bg-white border-none w-full text-left cursor-pointer transition-colors hover:bg-gray-50"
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