import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  doc,
  serverTimestamp,
  getDocs,
  addDoc,
} from "firebase/firestore";
import { useAuthUser } from "../hooks/useAuthUser";
import { Link } from "react-router-dom";

function AdminGiftCardsPage() {
  const { user } = useAuthUser();

  const [giftCardProducts, setGiftCardProducts] = useState([]);
  const [issuedGiftCards, setIssuedGiftCards] = useState([]);
  const [giftCardForm, setGiftCardForm] = useState({
    amount: "",
    description: "",
    expiresInDays: "365",
  });

  useEffect(() => {
    const q = query(collection(db, "giftCards"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setIssuedGiftCards(list);
      },
      (error) => {
        console.error("Error loading gift cards:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setGiftCardProducts(list.filter((product) => product.isGiftCard));
      } catch (error) {
        console.error("Error loading products:", error);
      }
    };

    fetchProducts();
  }, []);

  async function handleCreateGiftCardProduct(e) {
    e.preventDefault();

    if (!user?.uid || !user?.email) {
      alert("You must be signed in.");
      return;
    }

    const amount = Number(giftCardForm.amount);
    const expiresInDays = Number(giftCardForm.expiresInDays || 365);

    if (!amount || amount <= 0) {
      alert("Gift card amount must be greater than 0.");
      return;
    }

    if (!giftCardForm.description.trim()) {
      alert("Description is required.");
      return;
    }

    if (!expiresInDays || expiresInDays < 1) {
      alert("Expiration days must be at least 1.");
      return;
    }

    try {
      const productId = `GC-${Date.now()}`;

      await addDoc(collection(db, "products"), {
        productId,
        title: `$${amount} Gift Card`,
        description: giftCardForm.description.trim(),
        brand: "ShopNGo",
        category: "Gift Cards",
        price: amount,
        previousPrice: null,
        sellerId: user.uid,
        sellerEmail: user.email,
        images: [
          "data:image/jpeg;base64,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"
        ],
        variations: [],
        createdAt: serverTimestamp(),
        status: "pending",
        isGiftCard: true,
        giftCardAmount: amount,
        giftCardExpiresInDays: expiresInDays,
      });

      setGiftCardForm({
        amount: "",
        description: "",
        expiresInDays: "365",
      });

      alert("Gift card product created.");
    } catch (error) {
      console.error("Error creating gift card product:", error);
      alert(error.message);
    }
  }

  async function handleToggleGiftCardStatus(card) {
    try {
      await updateDoc(doc(db, "giftCards", card.id), {
        status: card.status === "active" ? "canceled" : "active",
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error toggling gift card:", error);
      alert("Could not update gift card.");
    }
  }

  const isGiftCardExpired = (card) => {
    if (!card.expiresAt) return false;
    return new Date(card.expiresAt) < new Date();
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
                Gift Cards
              </h1>
              <p className="text-[#6F829A]">
                Create gift card products and manage issued customer gift cards.
              </p>
            </div>

            <Link
              to="/admin"
              className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#F8FBFF]"
            >
              Back to Admin Dashboard
            </Link>
          </div>

          <div className="mb-12 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Create Gift Card Product
              </h2>
            </div>

            <form
              onSubmit={handleCreateGiftCardProduct}
              className="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Gift Card Amount
                </label>
                <input
                  type="number"
                  value={giftCardForm.amount}
                  onChange={(e) =>
                    setGiftCardForm((prev) => ({
                      ...prev,
                      amount: e.target.value,
                    }))
                  }
                  placeholder="25"
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Expiration Days
                </label>
                <input
                  type="number"
                  value={giftCardForm.expiresInDays}
                  onChange={(e) =>
                    setGiftCardForm((prev) => ({
                      ...prev,
                      expiresInDays: e.target.value,
                    }))
                  }
                  placeholder="365"
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={giftCardForm.description}
                  onChange={(e) =>
                    setGiftCardForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Digital ShopNGo gift card."
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                >
                  Create Gift Card Product
                </button>
              </div>
            </form>
          </div>

          <div className="mb-12 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Gift Card Products
              </h2>
              <p className="mt-2 text-[#6F829A]">
                Gift card products currently listed on the site.
              </p>
            </div>

            {giftCardProducts.length === 0 ? (
              <p className="text-[#6F829A]">No gift card products created yet.</p>
            ) : (
              <div className="space-y-4">
                {giftCardProducts.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <h3 className="text-lg font-bold text-[#24324A]">
                      {product.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#6F829A]">
                      {product.description}
                    </p>
                    <p className="mt-1 text-sm text-[#6F829A]">
                      Amount: $
                      {Number(product.giftCardAmount || product.price).toFixed(2)}
                    </p>
                    <p className="mt-1 text-sm text-[#6F829A]">
                      Expires in: {product.giftCardExpiresInDays || 365} days
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Issued Gift Cards
              </h2>
              <div className="rounded-full bg-[#F8FBFF] px-4 py-2 text-sm font-semibold text-[#6F829A]">
                {issuedGiftCards.length} issued
              </div>
            </div>

            {issuedGiftCards.length === 0 ? (
              <p className="text-[#6F829A]">No gift cards have been issued yet.</p>
            ) : (
              <div className="space-y-4">
                {issuedGiftCards.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-[#24324A]">
                            {card.code}
                          </h3>
                          <span className="rounded-full border border-[#E7ECF3] bg-white px-3 py-1 text-xs font-bold text-[#6F829A]">
                            {card.status}
                          </span>
                          {isGiftCardExpired(card) && (
                            <span className="rounded-full bg-[#FFF6F9] px-3 py-1 text-xs font-bold text-[#D85E83]">
                              expired
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-sm text-[#6F829A]">
                          Product: {card.productTitle || "Gift Card"}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Purchaser: {card.purchaserEmail}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Original Amount: $
                          {Number(card.originalAmount || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Remaining Amount: $
                          {Number(card.remainingAmount || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Expires:{" "}
                          {card.expiresAt
                            ? new Date(card.expiresAt).toLocaleDateString()
                            : "No expiration"}
                        </p>
                      </div>

                      <div>
                        <button
                          onClick={() => handleToggleGiftCardStatus(card)}
                          className={`rounded-full px-6 py-3 font-bold ${
                            card.status === "active"
                              ? "border border-[#F4CCD8] bg-[#FFF6F9] text-[#D85E83] hover:bg-[#FDECF3]"
                              : "bg-[#7CC8F8] text-white hover:bg-[#67bced]"
                          }`}
                        >
                          {card.status === "active"
                            ? "Deactivate"
                            : "Set Active"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminGiftCardsPage;