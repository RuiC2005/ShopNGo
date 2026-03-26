import Navbar from "../components/Navbar";
import { Link, Navigate } from "react-router-dom";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";

function UserAccount() {
  const user = auth.currentUser;
  const navigate = useNavigate(); // ✅ ADD THIS LINE

  if (!user) return <Navigate to="/register" replace />;

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
            <aside className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-6 text-2xl font-bold text-[#24324A]">
                My Account
              </h2>

              <nav className="flex flex-col gap-3">
                <button className="rounded-full bg-[#F8FBFF] px-4 py-3 text-left font-semibold text-[#24324A] transition-all hover:bg-[#DFF4FF]">
                  Profile
                </button>

                <button className="rounded-full bg-[#F8FBFF] px-4 py-3 text-left font-semibold text-[#24324A] transition-all hover:bg-[#DFF4FF]">
                  Orders
                </button>

                <button
  onClick={() => navigate("/addresses")}
  className="w-full rounded-full bg-[#DFF4FF] px-4 py-3 text-left font-bold text-[#24324A] transition-all hover:bg-[#cfeeff]"
>
  Addresses
</button>

                {/* ✅ FIXED PAYMENT BUTTON */}
                <button
                  onClick={() => navigate("/payment")}
                  className="w-full rounded-full bg-[#DFF4FF] px-4 py-3 text-left font-bold text-[#24324A] transition-all hover:bg-[#cfeeff]"
                >
                  Payment
                </button>

                <button className="rounded-full bg-[#F8FBFF] px-4 py-3 text-left font-semibold text-[#24324A] transition-all hover:bg-[#DFF4FF]">
                  Settings
                </button>
              </nav>

              <div className="mt-8 rounded-[24px] bg-[#FFF9FC] p-5">
                <p className="text-lg font-bold text-[#24324A]">
                  Want to sell items?
                </p>
                <p className="mt-2 text-sm text-[#6F829A]">
                  Upgrade your account to become a seller.
                </p>

                <Link
                  to="/upgrade-seller"
                  className="mt-4 inline-block rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                >
                  Upgrade to Seller
                </Link>
              </div>
            </aside>

            <main className="space-y-6">
              <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
                  Welcome, {user.email}
                </h1>
                <p className="mt-2 text-[#6F829A]">
                  Manage your account, view orders, and update your details.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                  <h3 className="mb-2 text-xl font-bold text-[#24324A]">
                    Orders
                  </h3>
                  <p className="mb-5 text-[#6F829A]">
                    View past orders and delivery updates.
                  </p>
                  <Link
                    to="/orders"
                    className="inline-block rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                  >
                    View Orders
                  </Link>
                </div>

                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                  <h3 className="mb-2 text-xl font-bold text-[#24324A]">
                    Saved Items
                  </h3>
                  <p className="mb-5 text-[#6F829A]">
                    See your saved items and wishlist.
                  </p>
                  <Link
                    to="/saved"
                    className="inline-block rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                  >
                    View Saved
                  </Link>
                </div>

                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                  <h3 className="mb-2 text-xl font-bold text-[#24324A]">
                    Settings
                  </h3>
                  <p className="mb-5 text-[#6F829A]">
                    Update password, email, and preferences.
                  </p>
                  <button className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]">
                    Open Settings
                  </button>
                </div>

                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                  <h3 className="mb-2 text-xl font-bold text-[#24324A]">
                    Support
                  </h3>
                  <p className="mb-5 text-[#6F829A]">
                    Need help? Contact support.
                  </p>
                  <button className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]">
                    Get Help
                  </button>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}

export default UserAccount;