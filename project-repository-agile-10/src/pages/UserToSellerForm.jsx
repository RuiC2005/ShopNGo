import Navbar from "../components/Navbar";
import { useState } from "react";
import { db } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Link } from "react-router-dom";

function UserToSellerForm() {
  const { user } = useAuthUser();

  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [agree, setAgree] = useState(false);
  const [status, setStatus] = useState({ loading: false, error: "", ok: "" });

  if (!user) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ loading: true, error: "", ok: "" });

    try {
      if (!storeName.trim()) throw new Error("Please enter a store name.");
      if (!agree) throw new Error("Please agree to the seller terms.");

      await addDoc(collection(db, "sellerRequests"), {
        uid: user.uid,
        email: user.email,
        storeName: storeName.trim(),
        phone: phone.trim(),
        reason: reason.trim(),
        status: "pending",
        createdAt: serverTimestamp(),
      });

      setStatus({
        loading: false,
        error: "",
        ok: "Request submitted! Status: pending.",
      });

      setStoreName("");
      setPhone("");
      setReason("");
      setAgree(false);
    } catch (err) {
      setStatus({ loading: false, error: err.message, ok: "" });
    }
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB] px-5 py-10">
        <div className="mx-auto mb-8 flex max-w-[560px] items-center justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
            Upgrade to Seller
          </h1>

          <Link
            to="/user-account"
            className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
          >
            ← Back
          </Link>
        </div>

        <div className="mx-auto w-[560px] max-w-full rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_20px_50px_rgba(36,50,74,0.08)] sm:p-8">
          <p className="mb-6 text-[#6F829A]">
            Submit a request to become a seller. Our team will review it.
          </p>

          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <label className="font-semibold text-[#5F728B]">Store Name</label>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Example: Bri’s Shop"
              className="w-full rounded-2xl border border-[#E7EAF0] p-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            />

            <label className="mt-2 font-semibold text-[#5F728B]">
              Phone (optional)
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(915) 123-4567"
              className="w-full rounded-2xl border border-[#E7EAF0] p-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            />

            <label className="mt-2 font-semibold text-[#5F728B]">
              Why do you want to be a seller?
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Short explanation..."
              rows={4}
              className="w-full rounded-2xl border border-[#E7EAF0] p-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            />

            <label className="mt-2 flex cursor-pointer items-center gap-2.5 text-[#24324A]">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#7CC8F8] focus:ring-[#7CC8F8]"
              />
              I agree to the seller terms and guidelines.
            </label>

            {status.error && (
              <p className="mt-1.5 font-semibold text-[#D85E83]">
                {status.error}
              </p>
            )}

            {status.ok && (
              <p className="mt-1.5 font-semibold text-green-600">
                {status.ok}
              </p>
            )}

            <button
              className="mt-4 rounded-full bg-[#7CC8F8] p-4 font-extrabold text-white transition-all hover:bg-[#67bced] disabled:cursor-not-allowed disabled:bg-[#9fd8fb]"
              disabled={status.loading}
            >
              {status.loading ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default UserToSellerForm;