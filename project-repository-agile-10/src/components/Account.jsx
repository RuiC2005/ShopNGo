import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";

function Account() {
  const user = useAuthUser();
  const nav = useNavigate();

  async function handleSignOut() {
    await signOut(auth);
    nav("/");
  }

  return (
    <div className="account-dropdown">
      <button className="account-trigger" type="button">
        <div className="account-avatar" />
        <div className="account-text">
          <div className="account-small">Hello{user ? `, ${user.email}` : ","}</div>
          <span className="account-bold">{user ? "Account" : "Sign In"}</span>
        </div>
      </button>

      {/* Show dropdown only if logged in */}
      {user && (
        <div className="account-menu">
          <Link className="account-menu-item" to="/account">
            My ShopNGo Account
          </Link>

          <Link className="account-menu-item" to="/user-2-seller-form">
            Become a Seller
          </Link>

          <div className="account-menu-divider" />

          <button className="account-menu-item danger" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export default Account;