import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";

function Account() {
  const user = useAuthUser();
  const nav = useNavigate();
  const [role, setRole] = useState(null);

  //Fetch role from Firestore
  useEffect(() => {
    async function fetchRole() {
      if (!user) return;

      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));

        if (docSnap.exists()) {
          setRole(docSnap.data().role);
        }
      } catch (err) {
        console.error("Error fetching role:", err);
      }
    }

    fetchRole();
  }, [user]);

  async function handleSignOut() {
    await signOut(auth);
    nav("/");
  }

  return (
    <div className="account-dropdown">
      <button
        className="account-trigger"
        type="button"
        onClick={() => {
          nav("/account");
        }}
      >
        <div className="account-avatar" />
        <div className="account-text">
          <div className="account-small">
            Hello{user ? `, ${user.email}` : ","}
          </div>
          <span className="account-bold">
            {user ? "Account" : "Sign In"}
          </span>
        </div>
      </button>

      {/* Show dropdown only if logged in */}
      {user && (
        <div className="account-menu">
          <Link className="account-menu-item" to="/account">
            My ShopNGo Account
          </Link>

          {/*ONLY show if role is buyer */}
          {role === "buyer" && (
            <Link
              className="account-menu-item"
              to="/user-2-seller-form"
            >
              Become a Seller
            </Link>
          )}

          <div className="account-menu-divider" />

          <button
            className="account-menu-item danger"
            onClick={handleSignOut}
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export default Account;