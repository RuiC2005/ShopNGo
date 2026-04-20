import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuthUser } from "../hooks/useAuthUser";
import { auth, db } from "../firebase";
import { updatePassword, updateProfile } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

function SettingsPage() {
  const { user, loading } = useAuthUser();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUserSettings() {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        setFullName(user.displayName || "");

        if (snap.exists()) {
          const data = snap.data();
          setPhone(data.phone || "");
          if (!user.displayName && data.fullName) {
            setFullName(data.fullName);
          }
        }
      } catch (err) {
        console.error("Error loading settings:", err);
      }
    }

    loadUserSettings();
  }, [user]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB] px-4 py-12 text-center text-[#6F829A]">
          Loading settings...
        </div>
      </>
    );
  }

  if (!user) {
    return <Navigate to="/register" replace />;
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    setMessage("");
    setError("");

    try {
      await updateProfile(auth.currentUser, {
        displayName: fullName.trim(),
      });

      await setDoc(
        doc(db, "users", user.uid),
        {
          email: user.email || "",
          fullName: fullName.trim(),
          phone: phone.trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setMessage("Profile updated successfully.");
    } catch (err) {
      console.error(err);
      setError("Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setSavingPassword(true);
    setMessage("");
    setError("");

    try {
      if (!newPassword || !confirmPassword) {
        throw new Error("Please fill out both password fields.");
      }

      if (newPassword.length < 6) {
        throw new Error("Password must be at least 6 characters.");
      }

      if (newPassword !== confirmPassword) {
        throw new Error("Passwords do not match.");
      }

      await updatePassword(auth.currentUser, newPassword);

      setNewPassword("");
      setConfirmPassword("");
      setMessage("Password updated successfully.");
    } catch (err) {
      console.error(err);

      if (err.code === "auth/requires-recent-login") {
        setError("For security, please sign out and sign back in before changing your password.");
      } else {
        setError(err.message || "Could not update password.");
      }
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1000px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
                Account Settings
              </h1>
              <p className="mt-2 text-[#6F829A]">
                Update your name, password, and basic account information.
              </p>
            </div>

            <Link
              to="/user-account"
              className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#F8FBFF]"
            >
              Back to Account
            </Link>
          </div>

          {message && (
            <div className="mb-4 rounded-2xl border border-[#D6F5DF] bg-[#F3FFF7] px-4 py-3 text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-2xl border border-[#F4CCD8] bg-[#FFF6F9] px-4 py-3 text-[#D85E83]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                Profile Information
              </h2>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={user.email || ""}
                    readOnly
                    className="w-full rounded-2xl border border-[#E7EAF0] bg-[#F8F8F8] px-4 py-3 text-[#6F829A]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(915) 123-4567"
                    className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced] disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                Change Password
              </h2>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="rounded-full bg-[#24324A] px-6 py-3 font-bold text-white hover:opacity-95 disabled:opacity-60"
                >
                  {savingPassword ? "Updating..." : "Update Password"}
                </button>
              </form>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default SettingsPage;