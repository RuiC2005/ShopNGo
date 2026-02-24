import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";

import Navbar from "../components/Navbar";
import CategoryBar from "../components/CategoryBar";

function UserPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // Get role from Firestore
      const docSnap = await getDoc(doc(db, "users", user.uid));

      if (docSnap.exists()) {
        const role = docSnap.data().role;

        if (role === "admin") {
          navigate("/admin");
        } else if (role === "seller") {
          navigate("/sell");
        } else {
          navigate("/"); // buyer goes to landing
        }
      } else {
        alert("No role found. Please contact admin.");
      }

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <>
      <Navbar />
      <CategoryBar />

      <div className="user-page">
        <div className="login-card">
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">
            Sign in to your ShopNGo account
          </p>

          <div className="login-form">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="login-button" onClick={handleLogin}>
              Sign In
            </button>

            <p style={{ marginTop: "15px" }}>
            Don’t have an account?{" "}
            <span
              style={{ color: "blue", cursor: "pointer" }}
              onClick={() => navigate("/register")}
            >
              Register
            </span>
          </p>
          
          </div>
        </div>
      </div>
    </>
  );
}

export default UserPage;