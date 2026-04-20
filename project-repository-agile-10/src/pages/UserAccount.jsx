import { Link, Navigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuthUser } from "../hooks/useAuthUser";

function UserAccount() {
  const { user, role, loading } = useAuthUser();

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB] px-4 py-12 text-center text-[#6F829A]">
          Loading...
        </div>
      </>
    );
  }

  if (!user) return <Navigate to="/register" replace />;

  const displayName = user.displayName || user.email;

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 lg:grid-cols-[290px_1fr]">
          {/* LEFT SIDEBAR */}
          <aside className="rounded-[28px] border border-white/70 bg-white/90 p-7 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <h2 className="mb-6 text-2xl font-extrabold text-[#24324A]">
              My Account
            </h2>

            <nav className="flex flex-col gap-4">
              <Link
                to="/profile"
                className="rounded-full bg-[#F3F5F9] px-5 py-4 text-lg font-bold text-[#24324A] hover:bg-[#EAF4FF]"
              >
                Profile
              </Link>
              <Link
                to="/orders"
                className="rounded-full bg-[#F3F5F9] px-5 py-4 text-lg font-bold text-[#24324A] hover:bg-[#EAF4FF]"
              >
                Orders
              </Link>
              <Link
                to="/addresses"
                className="rounded-full bg-[#DFF4FF] px-5 py-4 text-lg font-bold text-[#24324A] hover:bg-[#D3EEFF]"
              >
                Addresses
              </Link>
              <Link
                to="/payment"
                className="rounded-full bg-[#DFF4FF] px-5 py-4 text-lg font-bold text-[#24324A] hover:bg-[#D3EEFF]"
              >
                Payment
              </Link>
              <Link
                to="/settings"
                className="rounded-full bg-[#F3F5F9] px-5 py-4 text-lg font-bold text-[#24324A] hover:bg-[#EAF4FF]"
              >
                Settings
              </Link>
            </nav>

            {role === "buyer" && (
              <div className="mt-8 rounded-[24px] bg-[#FFF9FC] p-6">
                <p className="text-2xl font-extrabold text-[#24324A]">
                  Want to sell items?
                </p>
                <p className="mt-3 text-lg text-[#6F829A]">
                  Upgrade your account to become a seller.
                </p>

                <Link
                  to="/become-seller"
                  className="mt-5 inline-block rounded-full bg-[#7CC8F8] px-6 py-4 text-xl font-bold text-white hover:bg-[#67bced]"
                >
                  Upgrade to Seller
                </Link>
              </div>
            )}
          </aside>

          {/* MAIN CONTENT */}
          <main>
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h1 className="text-5xl font-extrabold tracking-tight text-[#24324A]">
                Welcome, {displayName}
              </h1>
              <p className="mt-3 text-xl text-[#6F829A]">
                Manage your account, view orders, and update your details.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-[28px] border border-white/70 bg-white/90 p-7 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                <h3 className="text-2xl font-extrabold text-[#24324A]">Orders</h3>
                <p className="mt-4 text-lg text-[#6F829A]">
                  View past orders and delivery updates.
                </p>
                <Link
                  to="/orders"
                  className="mt-6 inline-block rounded-full bg-[#7CC8F8] px-6 py-4 text-xl font-bold text-white hover:bg-[#67bced]"
                >
                  View Orders
                </Link>
              </div>

              <div className="rounded-[28px] border border-white/70 bg-white/90 p-7 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                <h3 className="text-2xl font-extrabold text-[#24324A]">Saved Items</h3>
                <p className="mt-4 text-lg text-[#6F829A]">
                  See your saved items and wishlist.
                </p>
                <Link
                  to="/saved"
                  className="mt-6 inline-block rounded-full bg-[#7CC8F8] px-6 py-4 text-xl font-bold text-white hover:bg-[#67bced]"
                >
                  View Saved
                </Link>
              </div>

              <div className="rounded-[28px] border border-white/70 bg-white/90 p-7 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                <h3 className="text-2xl font-extrabold text-[#24324A]">Settings</h3>
                <p className="mt-4 text-lg text-[#6F829A]">
                  Update name, password, and account details.
                </p>
                <Link
                  to="/settings"
                  className="mt-6 inline-block rounded-full border-2 border-[#8BB7FF] bg-white px-6 py-4 text-xl font-bold text-[#24324A] hover:bg-[#F8FBFF]"
                >
                  Open Settings
                </Link>
              </div>

              <div className="rounded-[28px] border border-white/70 bg-white/90 p-7 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                <h3 className="text-2xl font-extrabold text-[#24324A]">Support</h3>
                <p className="mt-4 text-lg text-[#6F829A]">
                  Need help? Contact support.
                </p>
                <a
                  href="mailto:support@shopngo.com"
                  className="mt-6 inline-block rounded-full border border-[#E7ECF3] bg-white px-6 py-4 text-xl font-bold text-[#24324A] hover:bg-[#F8FBFF]"
                >
                  Get Help
                </a>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

export default UserAccount;