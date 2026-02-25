import Navbar from "../components/Navbar";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

function UserToSellerForm() {
  const user = auth.currentUser;

  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [agree, setAgree] = useState(false);
  const [status, setStatus] = useState({ loading: false, error: "", ok: "" });

  if (!user) return <Navigate to="/register" replace />;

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

      <div className="upgrade-page">
        <div className="upgrade-card">
          <h1 className="upgrade-title">Upgrade to Seller</h1>
          <p className="upgrade-subtitle">
            Submit a request to become a seller. Our team will review it.
          </p>

          <form className="upgrade-form" onSubmit={handleSubmit}>
            <label>Store Name</label>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Example: Rui’s Shop"
            />

            <label>Phone (optional)</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(915) 123-4567"
            />

            <label>Why do you want to be a seller?</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Short explanation..."
              rows={4}
            />

            <label className="upgrade-checkbox">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              I agree to the seller terms and guidelines.
            </label>

            {status.error && <p className="upgrade-error">{status.error}</p>}
            {status.ok && <p className="upgrade-ok">{status.ok}</p>}

            <button className="upgrade-submit" disabled={status.loading}>
              {status.loading ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default UserToSellerForm;