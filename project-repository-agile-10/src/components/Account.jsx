import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";

function Account() {
  const { user, role } = useAuthUser();
  const nav = useNavigate();

  async function handleSignOut() {
    try {
      await signOut(auth);
      nav("/account");
    } catch (error) {
      alert(error.message);
    }
  }

  const buyerLinks = [
    { label: "My ShopNGo Account", to: "/user-account" },
    { label: "Request to be a Seller", to: "/become-seller" },
    { label: "Order History", to: "/orders" },
  ];

  const sellerLinks = [
    { label: "My ShopNGo Account", to: "/user-account" },
    { label: "Seller Center", to: "/sell" },
    { label: "Order History", to: "/orders" },
  ];

  const adminLinks = [
    { label: "My ShopNGo Account", to: "/user-account" },
    { label: "Admin Dashboard", to: "/admin" },
    { label: "Manage Products", to: "/admin/manage-products" },
    { label: "Gift Cards", to: "/admin/gift-cards" },
    { label: "Promo Codes", to: "/admin/promo-codes" },
  ];

  let menuLinks = [];

  if (role === "buyer") {
    menuLinks = buyerLinks;
  } else if (role === "seller") {
    menuLinks = sellerLinks;
  } else if (role === "admin") {
    menuLinks = adminLinks;
  }

  return (
    <div className="relative z-[21000] group">
      <button
        type="button"
        onClick={() => {
          if (!user) nav("/account");
        }}
        className="flex items-center gap-3 rounded-full border border-white/70 bg-white px-3 py-2 text-[#24324A] shadow-[0_10px_25px_rgba(36,50,74,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(36,50,74,0.10)]"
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

        <div className="hidden text-left leading-tight sm:flex sm:flex-col">
          {user ? (
            <>
              <div className="text-xs text-[#8CA0B8]">
                Hello, {user.email.split("@")[0]}
              </div>
              <span className="text-sm font-extrabold text-[#24324A]">
                Account
              </span>
            </>
          ) : (
            <>
              <div className="text-xs text-[#8CA0B8]">Hello, sign in</div>
              <span className="text-sm font-extrabold text-[#24324A]">
                Account
              </span>
            </>
          )}
        </div>
      </button>

      {user && (
        <div className="invisible pointer-events-none absolute right-0 top-full z-[21001] pt-3 opacity-0 transition-all duration-150 group-hover:visible group-hover:pointer-events-auto group-hover:opacity-100">
          <div className="w-72 overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_22px_50px_rgba(36,50,74,0.20)]">
            <div className="border-b border-[#EEF4FA] bg-[#FFF9FC] px-5 py-4">
              <p className="text-sm font-bold text-[#24324A]">
                Signed in as {role}
              </p>
              <p className="mt-1 text-xs text-[#8CA0B8]">{user.email}</p>
            </div>

            {menuLinks.map((item, index) => (
              <Link
                key={index}
                to={item.to}
                className="block border-b border-[#EEF4FA] px-5 py-3.5 font-semibold text-[#24324A] transition-colors hover:bg-[#F8FBFF]"
              >
                {item.label}
              </Link>
            ))}

            <button
              className="block w-full px-5 py-3.5 text-left font-semibold text-[#E16A8C] transition-colors hover:bg-[#FFF6F9]"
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