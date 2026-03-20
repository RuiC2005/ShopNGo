import Navbar from "../components/Navbar";
import { useState } from "react";
import { db } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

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

      setStatus({ loading: false, error: "", ok: "Request submitted! Status: pending." });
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

      <div className="bg-gray-50 py-10 px-5 min-h-[70vh] flex justify-center">
        <div className="bg-white w-[520px] max-w-full rounded-2xl p-6 sm:p-8 shadow-[0_10px_25px_rgba(0,0,0,0.06)]">
          <h1 className="m-0 text-[26px] font-black text-gray-900">Upgrade to Seller</h1>
          <p className="mt-2 mb-4 text-gray-500">
            Submit a request to become a seller. Our team will review it.
          </p>

          <form className="flex flex-col gap-2.5" onSubmit={handleSubmit}>
            <label className="font-medium text-gray-700">Store Name</label>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Example: Rui’s Shop"
              className="p-3 rounded-xl border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <label className="font-medium text-gray-700 mt-2">Phone (optional)</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(915) 123-4567"
              className="p-3 rounded-xl border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <label className="font-medium text-gray-700 mt-2">Why do you want to be a seller?</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Short explanation..."
              rows={4}
              className="p-3 rounded-xl border border-gray-300 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <label className="flex gap-2.5 items-center mt-1.5 text-gray-900 cursor-pointer">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              I agree to the seller terms and guidelines.
            </label>

            {status.error && <p className="text-red-600 font-semibold m-0 mt-1.5">{status.error}</p>}
            {status.ok && <p className="text-green-600 font-semibold m-0 mt-1.5">{status.ok}</p>}

            <button className="mt-2.5 bg-blue-600 text-white border-none p-3 rounded-xl cursor-pointer font-extrabold hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed" disabled={status.loading}>
              {status.loading ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default UserToSellerForm;