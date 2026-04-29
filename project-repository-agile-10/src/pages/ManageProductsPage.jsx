import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { useAuthUser } from "../hooks/useAuthUser";

export default function ManageProductsPage() {
  const { user } = useAuthUser();
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(
      collection(db, "products"),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      setProducts(list);
    });

    return () => unsubscribe();
  }, []);

  async function approveProduct(productId) {
    if (!user?.uid) {
      alert("You must be signed in as admin.");
      return;
    }

    try {
      await updateDoc(doc(db, "products", productId), {
        status: "approved",
        approvedAt: serverTimestamp(),
        approvedBy: user.uid,
      });

      alert("Product approved.");
    } catch (error) {
      console.error("Approve failed:", error);
      alert(error.message);
    }
  }

  async function rejectProduct(productId) {
    if (!user?.uid) {
      alert("You must be signed in as admin.");
      return;
    }

    try {
      await updateDoc(doc(db, "products", productId), {
        status: "rejected",
      });

      alert("Product rejected.");
    } catch (error) {
      console.error("Reject failed:", error);
      alert(error.message);
    }
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB] p-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Manage Products</h1>
          </div>

          <button
            onClick={() => navigate(-1)}
            className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#FDECF3]"
          >
            ← Back
          </button>
        </div>

        {products.length === 0 ? (
          <p>No pending products.</p>
        ) : (
          <div className="space-y-4">
            {products.map((p) => (
              <div key={p.id} className="bg-white p-5 rounded-xl shadow">
                <h2 className="font-bold">{p.title}</h2>
                <p>{p.description}</p>
                <p className="text-sm text-gray-500">
                  Seller: {p.sellerEmail}
                </p>

                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => approveProduct(p.id)}
                    className="bg-green-500 text-white px-4 py-2 rounded"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => rejectProduct(p.id)}
                    className="bg-red-500 text-white px-4 py-2 rounded"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}