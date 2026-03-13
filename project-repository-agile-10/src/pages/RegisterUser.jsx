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

      <div className="flex justify-center py-[60px] px-5 bg-gray-50 min-h-[70vh]">
        <div className="bg-white p-6 sm:p-8 rounded-2xl w-full max-w-[420px] shadow-[0_10px_25px_rgba(0,0,0,0.08)]">
          <h1 className="text-center mb-2.5 text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="text-center text-gray-500 mb-7.5">
            Register for your ShopNGo account
          </p>

          <div className="flex flex-col gap-4">
            <label className="text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="p-3 rounded-xl border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <label className="text-sm font-medium text-gray-700 mb-1 mt-2">Password</label>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="p-3 rounded-xl border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button className="mt-2.5 bg-blue-600 text-white p-3 rounded-xl border-none font-semibold cursor-pointer hover:bg-blue-700 transition-colors" onClick={handleRegister}>
              Register
            </button>

            <p className="mt-4 text-center text-gray-600">
              Already have an account?{" "}
              <span
                className="text-blue-600 font-semibold cursor-pointer hover:underline"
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