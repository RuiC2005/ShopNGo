import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { auth, db } from "../firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { Link, Navigate } from "react-router-dom";

function PaymentPage() {
  const user = auth.currentUser;

  const [cards, setCards] = useState([]);
  const [cardNumber, setCardNumber] = useState("");
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const paymentMethodsRef = collection(db, "users", user.uid, "paymentMethods");
    const q = query(paymentMethodsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setCards(list);
        setLoading(false);
      },
      (error) => {
        console.error("Error loading payment methods:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  if (!user) return <Navigate to="/register" replace />;

  async function addCard() {
    const trimmedName = name.trim();
    const digitsOnly = cardNumber.replace(/\D/g, "");
    const trimmedExpiry = expiry.trim();

    if (!trimmedName || !digitsOnly || digitsOnly.length < 4 || !trimmedExpiry) {
      alert("Please fill out cardholder name, card number, and expiry.");
      return;
    }

    const last4 = digitsOnly.slice(-4);

    let brand = "Card";
    if (digitsOnly.startsWith("4")) brand = "Visa";
    else if (/^5[1-5]/.test(digitsOnly)) brand = "Mastercard";
    else if (/^3[47]/.test(digitsOnly)) brand = "American Express";

    try {
      await addDoc(collection(db, "users", user.uid, "paymentMethods"), {
        cardholderName: trimmedName,
        last4,
        brand,
        expiry: trimmedExpiry,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });

      setName("");
      setCardNumber("");
      setExpiry("");
    } catch (error) {
      console.error("Error adding payment method:", error);
      alert("Could not save payment method.");
    }
  }

  async function deleteCard(id) {
    try {
      await deleteDoc(doc(db, "users", user.uid, "paymentMethods", id));
    } catch (error) {
      console.error("Error deleting payment method:", error);
      alert("Could not delete payment method.");
    }
  }

  async function editCard(id, currentName, currentExpiry) {
    const newName = prompt("Enter new cardholder name:", currentName || "");
    if (newName === null) return;

    const newExpiry = prompt("Enter new expiry (MM/YY):", currentExpiry || "");
    if (newExpiry === null) return;

    try {
      await updateDoc(doc(db, "users", user.uid, "paymentMethods", id), {
        cardholderName: newName.trim(),
        expiry: newExpiry.trim(),
      });
    } catch (error) {
      console.error("Error updating payment method:", error);
      alert("Could not update payment method.");
    }
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB] px-4 py-10">
        <div className="mx-auto mb-8 flex max-w-[900px] items-center justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
            Payment Methods
          </h1>

          <Link
            to="/user-account"
            className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
          >
            ← Back
          </Link>
        </div>

        <div className="mx-auto max-w-[900px] rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Cardholder Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            />

            <input
              type="text"
              placeholder="Card Number"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="w-full rounded-xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            />

            <input
              type="text"
              placeholder="Expiry (MM/YY)"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              className="w-full rounded-xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            />

            <button
              onClick={addCard}
              className="rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
            >
              Add Payment Method
            </button>
          </div>

          <div className="mt-8 space-y-4">
            {loading ? (
              <p className="text-[#6F829A]">Loading payment methods...</p>
            ) : cards.length === 0 ? (
              <p className="text-[#6F829A]">No payment methods added yet.</p>
            ) : (
              cards.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between rounded-xl border border-[#E7ECF3] p-4"
                >
                  <div>
                    <p className="font-bold text-[#24324A]">
                      {card.cardholderName}
                    </p>
                    <p className="text-sm text-[#6F829A]">
                      {card.brand} •••• •••• •••• {card.last4}{" "}
                      {card.expiry ? `• ${card.expiry}` : ""}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() =>
                        editCard(card.id, card.cardholderName, card.expiry)
                      }
                      className="rounded-full bg-yellow-400 px-4 py-2 font-bold text-white"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteCard(card.id)}
                      className="rounded-full bg-red-500 px-4 py-2 font-bold text-white"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default PaymentPage;