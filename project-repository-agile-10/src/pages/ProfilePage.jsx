import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuthUser } from "../hooks/useAuthUser";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

function ProfilePage() {
  const { user, loading } = useAuthUser();

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "",
  });

  useEffect(() => {
    async function loadProfile() {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const data = snap.data();

          setProfile({
            fullName: data.fullName || user.displayName || "",
            email: user.email || "",
            phone: data.phone || "",
            role: data.role || "buyer",
          });
        } else {
          setProfile({
            fullName: user.displayName || "",
            email: user.email || "",
            phone: "",
            role: "buyer",
          });
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      }
    }

    loadProfile();
  }, [user]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB] px-4 py-12 text-center">
          Loading profile...
        </div>
      </>
    );
  }

  if (!user) {
    return <Navigate to="/register" replace />;
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[900px] px-4 py-8">
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-extrabold text-[#24324A]">
                My Profile
              </h1>
              <p className="text-[#6F829A] mt-2">
                View your account information.
              </p>
            </div>

            <Link
              to="/user-account"
              className="rounded-full border px-5 py-3 bg-white text-[#24324A] font-bold hover:bg-[#F8FBFF]"
            >
              ← Back
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-[#8CA0B8]">Full Name</p>
                <p className="text-lg font-semibold text-[#24324A]">
                  {profile.fullName || "Not set"}
                </p>
              </div>

              <div>
                <p className="text-sm text-[#8CA0B8]">Email</p>
                <p className="text-lg font-semibold text-[#24324A]">
                  {profile.email}
                </p>
              </div>

              <div>
                <p className="text-sm text-[#8CA0B8]">Phone</p>
                <p className="text-lg font-semibold text-[#24324A]">
                  {profile.phone || "Not set"}
                </p>
              </div>

              <div>
                <p className="text-sm text-[#8CA0B8]">Role</p>
                <p className="text-lg font-semibold text-[#24324A] capitalize">
                  {profile.role}
                </p>
              </div>
            </div>

            <Link
              to="/settings"
              className="mt-6 inline-block rounded-full bg-[#7CC8F8] px-6 py-3 text-white font-bold hover:bg-[#67bced]"
            >
              Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProfilePage;