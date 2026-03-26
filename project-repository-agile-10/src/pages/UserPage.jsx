import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
 
import Navbar from "../components/Navbar";
 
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
      const docSnap = await getDoc(doc(db, "users", user.uid));
 
      if (docSnap.exists()) {
        const role = docSnap.data().role;
 
        if (role === "admin") {
          navigate("/admin");
        } else if (role === "seller") {
          navigate("/sell");
        } else {
          navigate("/");
        }
      } else {
        alert("No role found. Please contact admin.");
      }
    } catch (error) {
      alert(error.message);
    }
  };
 
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
 
      const userRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(userRef);
 
      if (!docSnap.exists()) {
        const assignedRole = user.email.endsWith("@shopngo.com")
          ? "admin"
          : "buyer";
 
        await setDoc(userRef, {
          email: user.email,
          role: assignedRole,
          createdAt: serverTimestamp(),
        });
 
        if (assignedRole === "admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
        return;
      }
 
      const role = docSnap.data().role;
 
      if (role === "admin") {
        navigate("/admin");
      } else if (role === "seller") {
        navigate("/sell");
      } else {
        navigate("/");
      }
    } catch (error) {
      alert(error.message);
    }
  };
 
  return (
<>
<Navbar />
 
      <div className="min-h-screen bg-[#FFF7FB]">
<div className="mx-auto flex max-w-[1280px] justify-center px-4 py-12 sm:px-6 lg:px-8">
<div className="w-full max-w-[460px] rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_20px_50px_rgba(36,50,74,0.08)] backdrop-blur-sm">
<div className="mb-8 text-center">
<h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
                Welcome Back
</h1>
<p className="mt-2 text-[#6F829A]">
                Sign in to your ShopNGo account
</p>
</div>
 
            <div className="flex flex-col gap-4">
<label className="text-sm font-semibold text-[#5F728B]">
                Email
</label>
<input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />
 
              <label className="mt-2 text-sm font-semibold text-[#5F728B]">
                Password
</label>
<input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />
 
              <button
                className="mt-4 rounded-full bg-[#7CC8F8] px-6 py-4 font-bold text-white transition-all hover:bg-[#67bced]"
                onClick={handleLogin}
>
                Sign In
</button>
 
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="mt-2 rounded-xl border border-gray-300 bg-white p-3 font-semibold text-gray-800 transition-colors hover:bg-gray-50"
>
                Sign in with Google
</button>
 
              <p className="mt-4 text-center text-[#6F829A]">
                Don’t have an account?{" "}
<span
                  className="cursor-pointer font-bold text-[#E16A8C] hover:underline"
                  onClick={() => navigate("/register")}
>
                  Register
</span>
</p>
</div>
</div>
</div>
</div>
</>
  );
}
 
export default UserPage;