import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import Navbar from "../components/Navbar";

function RegisterUser() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const assignedRole = email.endsWith("@shopngo.com") ? "admin" : "buyer";

      await setDoc(doc(db, "users", user.uid), {
        email,
        role: assignedRole,
        createdAt: serverTimestamp(),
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

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto flex max-w-[1280px] justify-center px-4 py-12 sm:px-6 lg:px-8">
          <div className="w-full max-w-[460px] rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_20px_50px_rgba(36,50,74,0.08)]">
            <div className="mb-8 text-center">
              <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
                Create Account
              </h1>
              <p className="mt-2 text-[#6F829A]">
                Join ShopNGo with a clean, simple signup.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <label className="text-sm font-semibold text-[#5F728B]">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />

              <label className="mt-2 text-sm font-semibold text-[#5F728B]">Password</label>
              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />

              <button
                className="mt-4 rounded-full bg-[#7CC8F8] px-6 py-4 font-bold text-white transition-all hover:bg-[#67bced]"
                onClick={handleRegister}
              >
                Register
              </button>

              <p className="mt-4 text-center text-[#6F829A]">
                Already have an account?{" "}
                <span
                  className="cursor-pointer font-bold text-[#E16A8C] hover:underline"
                  onClick={() => navigate("/account")}
                >
                  Sign In
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default RegisterUser;