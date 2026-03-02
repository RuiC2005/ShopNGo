import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { serverTimestamp } from "firebase/firestore";
import Navbar from "../components/Navbar";
import CategoryBar from "../components/CategoryBar";

function RegisterUser() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      //Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      //Auto-assign role
      const assignedRole = email.endsWith("@shopngo.com")
        ? "admin"
        : "buyer";

      //Save role in Firestore
      await setDoc(doc(db, "users", user.uid), {
        email: email,
        role: assignedRole,
        createdAt: serverTimestamp()
      });

      alert("Registration successful! Please log in.");
      navigate("/account");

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
          <h1 className="login-title">Create Account</h1>
          <p className="login-subtitle">
            Register for your ShopNGo account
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
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="login-button" onClick={handleRegister}>
              Register
            </button>

            <p style={{ marginTop: "15px" }}>
              Already have an account?{" "}
              <span
                style={{ color: "blue", cursor: "pointer" }}
                onClick={() => navigate("/account")}
              >
                Sign In
              </span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default RegisterUser;