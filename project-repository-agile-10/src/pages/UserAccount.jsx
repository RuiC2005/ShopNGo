import Navbar from "../components/Navbar";
import { Link, Navigate } from "react-router-dom";
import { auth } from "../firebase";
import "./UserPage.css";

function UserAccount() {
  const user = auth.currentUser;

  // If not logged in, send them to register (or /account/login if you make one)
  if (!user) return <Navigate to="/register" replace />;

  return (
    <>
      <Navbar />

      <div className="account-page">
        <div className="account-layout">
          {/* LEFT SIDEBAR */}
          <aside className="account-sidebar">
            <h2 className="account-sidebar-title">My Account</h2>

            <nav className="account-nav">
              <button className="account-nav-item">Profile</button>
              <button className="account-nav-item">Orders</button>
              <button className="account-nav-item">Addresses</button>
              <button className="account-nav-item">Payment</button>
              <button className="account-nav-item">Settings</button>
            </nav>

            <div className="account-upgrade-box">
              <p className="account-upgrade-title">Want to sell items?</p>
              <p className="account-upgrade-text">
                Upgrade your account to become a seller.
              </p>

              <Link to="/upgrade-seller" className="account-upgrade-btn">
                Upgrade to Seller
              </Link>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <main className="account-main">
            <div className="account-card">
              <h1 className="account-title">Welcome, {user.email}</h1>
              <p className="account-subtitle">
                Manage your account, view orders, and update your details.
              </p>
            </div>

            <div className="account-grid">
              <div className="account-tile">
                <h3>Orders</h3>
                <p>View past orders and delivery updates.</p>
                <button className="account-tile-btn">View Orders</button>
              </div>

              <div className="account-tile">
                <h3>Saved Items</h3>
                <p>See your saved items and wishlist.</p>
                <button className="account-tile-btn">View Saved</button>
              </div>

              <div className="account-tile">
                <h3>Settings</h3>
                <p>Update password, email, and preferences.</p>
                <button className="account-tile-btn">Open Settings</button>
              </div>

              <div className="account-tile">
                <h3>Support</h3>
                <p>Need help? Contact support.</p>
                <button className="account-tile-btn">Get Help</button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

export default UserAccount;