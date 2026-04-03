import Navbar from "../components/Navbar";
import { useEffect, useMemo, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  updateDoc,
  doc,
  setDoc,
  serverTimestamp,
  getDoc,
  orderBy,
  getDocs,
  addDoc,
} from "firebase/firestore";
import { useAuthUser } from "../hooks/useAuthUser";

function AdminPage() {
  const { user } = useAuthUser();

  const [requests, setRequests] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [replyInputs, setReplyInputs] = useState({});
  const [products, setProducts] = useState([]);

  const [promoCodes, setPromoCodes] = useState([]);
  const [promoForm, setPromoForm] = useState({
    code: "",
    type: "percent",
    value: "",
    minimumSubtotal: "",
    expiresAt: "",
    usageLimit: "",
    appliesToType: "all",
    appliesToCategories: [],
    appliesToProductIds: [],
  });

  const [giftCardProducts, setGiftCardProducts] = useState([]);
  const [issuedGiftCards, setIssuedGiftCards] = useState([]);
  const [giftCardForm, setGiftCardForm] = useState({
    amount: "",
    description: "",
    expiresInDays: "365",
  });

  useEffect(() => {
    const q = query(
      collection(db, "sellerRequests"),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setRequests(list);
      },
      (error) => {
        console.error("Error loading seller requests:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "productQuestions"),
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        list.sort((a, b) => {
          const aTime = a.createdAt?.seconds || 0;
          const bTime = b.createdAt?.seconds || 0;
          return bTime - aTime;
        });

        setQuestions(list);
      },
      (error) => {
        console.error("Error loading admin questions:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "promoCodes"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setPromoCodes(list);
      },
      (error) => {
        console.error("Error loading promo codes:", error);
      }
    );

    return () => unsubscribe();
  }, []);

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
        setProducts(list);
        setGiftCardProducts(list.filter((product) => product.isGiftCard));
      } catch (error) {
        console.error("Error loading products:", error);
      }
    };

    fetchProducts();
  }, []);

  const pendingQuestions = useMemo(
    () => questions.filter((q) => !q.answerText),
    [questions]
  );

  const pendingPromoCodes = useMemo(
    () => promoCodes.filter((promo) => promo.status === "pending"),
    [promoCodes]
  );

  const allCategories = useMemo(() => {
    return [...new Set(products.map((p) => p.category).filter(Boolean))].sort();
  }, [products]);

  async function approveRequest(request) {
    try {
      await setDoc(
        doc(db, "users", request.uid),
        {
          email: request.email || "",
          role: "seller",
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );

      await updateDoc(doc(db, "sellerRequests", request.id), {
        status: "approved",
      });
    } catch (err) {
      console.error("Approve request failed:", err);
      alert("Approve failed: " + err.message);
    }
  }

  async function denyRequest(request) {
    try {
      await updateDoc(doc(db, "sellerRequests", request.id), {
        status: "denied",
      });
    } catch (err) {
      console.error("Deny request failed:", err);
      alert(err.message);
    }
  }

  async function handleAnswerQuestion(questionId) {
    const answer = (replyInputs[questionId] || "").trim();

    if (!answer) {
      alert("Please write an answer first.");
      return;
    }

    if (!user?.uid || !user?.email) {
      alert("You must be signed in.");
      return;
    }

    try {
      await updateDoc(doc(db, "productQuestions", questionId), {
        answerText: answer,
        answeredByUid: user.uid,
        answeredByEmail: user.email,
        answeredByRole: "admin",
        answeredAt: serverTimestamp(),
      });

      setReplyInputs((prev) => ({
        ...prev,
        [questionId]: "",
      }));
    } catch (error) {
      console.error(error);
      alert("Could not submit answer.");
    }
  }

  function handleCategoryToggle(category) {
    setPromoForm((prev) => ({
      ...prev,
      appliesToCategories: prev.appliesToCategories.includes(category)
        ? prev.appliesToCategories.filter((c) => c !== category)
        : [...prev.appliesToCategories, category],
    }));
  }

  function handleProductToggle(productId) {
    setPromoForm((prev) => ({
      ...prev,
      appliesToProductIds: prev.appliesToProductIds.includes(productId)
        ? prev.appliesToProductIds.filter((id) => id !== productId)
        : [...prev.appliesToProductIds, productId],
    }));
  }

  async function handleCreatePromo(e) {
    e.preventDefault();

    if (!user?.uid || !user?.email) {
      alert("You must be signed in.");
      return;
    }

    const code = promoForm.code.trim().toUpperCase();
    const value = Number(promoForm.value);
    const minimumSubtotal = Number(promoForm.minimumSubtotal || 0);
    const usageLimit =
      promoForm.usageLimit === "" ? null : Number(promoForm.usageLimit);

    if (!code) {
      alert("Promo code is required.");
      return;
    }

    if (!["percent", "fixed", "shipping"].includes(promoForm.type)) {
      alert("Invalid promo type.");
      return;
    }

    if (!["all", "categories", "products"].includes(promoForm.appliesToType)) {
      alert("Invalid promo scope.");
      return;
    }

    if (
      promoForm.appliesToType === "categories" &&
      promoForm.appliesToCategories.length === 0
    ) {
      alert("Select at least one category.");
      return;
    }

    if (
      promoForm.appliesToType === "products" &&
      promoForm.appliesToProductIds.length === 0
    ) {
      alert("Select at least one product.");
      return;
    }

    if (promoForm.type !== "shipping" && (!value || value <= 0)) {
      alert("Promo value must be greater than 0.");
      return;
    }

    if (promoForm.type === "percent" && value > 100) {
      alert("Percent discount cannot be more than 100.");
      return;
    }

    if (usageLimit !== null && (Number.isNaN(usageLimit) || usageLimit < 1)) {
      alert("Usage limit must be at least 1.");
      return;
    }

    try {
      const existing = await getDoc(doc(db, "promoCodes", code));

      if (existing.exists()) {
        alert("That promo code already exists.");
        return;
      }

      await setDoc(doc(db, "promoCodes", code), {
        code,
        type: promoForm.type,
        value: promoForm.type === "shipping" ? 0 : value,
        minimumSubtotal,
        active: true,
        status: "approved",
        createdByUid: user.uid,
        createdByEmail: user.email,
        createdByRole: "admin",
        ownerUid: user.uid,
        ownerEmail: user.email,
        approvedByUid: user.uid,
        approvedByEmail: user.email,
        approvedAt: serverTimestamp(),
        expiresAt: promoForm.expiresAt
          ? new Date(`${promoForm.expiresAt}T23:59:59`).toISOString()
          : "",
        usageLimit,
        usageCount: 0,
        appliesToType: promoForm.appliesToType,
        appliesToCategories:
          promoForm.appliesToType === "categories"
            ? promoForm.appliesToCategories
            : [],
        appliesToProductIds:
          promoForm.appliesToType === "products"
            ? promoForm.appliesToProductIds
            : [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setPromoForm({
        code: "",
        type: "percent",
        value: "",
        minimumSubtotal: "",
        expiresAt: "",
        usageLimit: "",
        appliesToType: "all",
        appliesToCategories: [],
        appliesToProductIds: [],
      });

      alert("Promo code created.");
    } catch (error) {
      console.error("Error creating promo code:", error);
      alert(error.code ? `${error.code}: ${error.message}` : error.message);
    }
  }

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
        images: ["data:image/jpeg;base64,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"],
        variations: [],
        createdAt: serverTimestamp(),
        isGiftCard: true,
        giftCardAmount: amount,
        giftCardExpiresInDays: expiresInDays,
      });

      setGiftCardForm({
        amount: "",
        description: "",
        imageUrl: "",
        expiresInDays: "365",
      });

      alert("Gift card product created.");
    } catch (error) {
      console.error("Error creating gift card product:", error);
      alert(error.message);
    }
  }

  async function handleApprovePromo(promoId) {
    if (!user?.uid || !user?.email) return;

    try {
      await updateDoc(doc(db, "promoCodes", promoId), {
        status: "approved",
        approvedByUid: user.uid,
        approvedByEmail: user.email,
        approvedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error approving promo code:", error);
      alert("Could not approve promo code.");
    }
  }

  async function handleDenyPromo(promoId) {
    try {
      await updateDoc(doc(db, "promoCodes", promoId), {
        status: "denied",
        active: false,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error denying promo code:", error);
      alert("Could not deny promo code.");
    }
  }

  async function handleTogglePromo(promo) {
    try {
      await updateDoc(doc(db, "promoCodes", promo.id), {
        active: !promo.active,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error toggling promo code:", error);
      alert("Could not update promo code.");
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

  const isExpired = (promo) => {
    if (!promo.expiresAt) return false;
    return new Date(promo.expiresAt) < new Date();
  };

  const isGiftCardExpired = (card) => {
    if (!card.expiresAt) return false;
    return new Date(card.expiresAt) < new Date();
  };

  const isUsageExhausted = (promo) =>
    promo.usageLimit !== null &&
    promo.usageLimit !== undefined &&
    promo.usageCount >= promo.usageLimit;

  const getPromoScopeText = (promo) => {
    if (promo.appliesToType === "categories") {
      return promo.appliesToCategories?.length
        ? `Categories: ${promo.appliesToCategories.join(", ")}`
        : "Categories";
    }

    if (promo.appliesToType === "products") {
      const titles = products
        .filter((product) => promo.appliesToProductIds?.includes(product.id))
        .map((product) => product.title);

      return titles.length
        ? `Products: ${titles.join(", ")}`
        : "Specific products";
    }

    return "All products";
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Admin Center
            </h1>
            <p className="text-[#6F829A]">
              Manage seller requests, promo codes, gift cards, and answer questions.
            </p>
          </div>

          <div className="mb-12">
            <h2 className="mb-4 text-2xl font-bold text-[#24324A]">
              Seller Requests
            </h2>

            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              {requests.length === 0 ? (
                <p className="text-[#6F829A]">
                  No pending seller requests at this time.
                </p>
              ) : (
                <div className="space-y-4">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#F2E8EE] bg-[#FFF9FC] p-5 md:flex-row md:items-center"
                    >
                      <div>
                        <h3 className="mb-1 text-lg font-bold text-[#24324A]">
                          {req.storeName}
                        </h3>
                        <p className="mb-1 text-sm text-[#6F829A]">
                          <strong>Email:</strong> {req.email}
                        </p>
                        <p className="text-sm italic text-[#8CA0B8]">
                          "{req.reason}"
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <button
                          className="rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                          onClick={() => approveRequest(req)}
                        >
                          Approve
                        </button>

                        <button
                          className="rounded-full border border-[#F4CCD8] bg-[#FFF6F9] px-6 py-3 font-bold text-[#D85E83] hover:bg-[#FDECF3]"
                          onClick={() => denyRequest(req)}
                        >
                          Deny
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mb-12 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">Create Gift Card Product</h2>
            </div>

            <form onSubmit={handleCreateGiftCardProduct} className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Gift Card Amount
                </label>
                <input
                  type="number"
                  value={giftCardForm.amount}
                  onChange={(e) =>
                    setGiftCardForm((prev) => ({ ...prev, amount: e.target.value }))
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
              <h2 className="text-2xl font-bold text-[#24324A]">Gift Card Products</h2>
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
                    <h3 className="text-lg font-bold text-[#24324A]">{product.title}</h3>
                    <p className="mt-1 text-sm text-[#6F829A]">{product.description}</p>
                    <p className="mt-1 text-sm text-[#6F829A]">
                      Amount: ${Number(product.giftCardAmount || product.price).toFixed(2)}
                    </p>
                    <p className="mt-1 text-sm text-[#6F829A]">
                      Expires in: {product.giftCardExpiresInDays || 365} days
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mb-12 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">Issued Gift Cards</h2>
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
                          <h3 className="text-lg font-bold text-[#24324A]">{card.code}</h3>
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#6F829A] border border-[#E7ECF3]">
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
                          Original Amount: ${Number(card.originalAmount || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Remaining Amount: ${Number(card.remainingAmount || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Expires: {card.expiresAt ? new Date(card.expiresAt).toLocaleDateString() : "No expiration"}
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
                          {card.status === "active" ? "Deactivate" : "Set Active"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mb-12 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">Create Promo Code</h2>
              <p className="mt-2 text-[#6F829A]">
                Admin promo codes go live immediately and can target all products, categories, or specific products.
              </p>
            </div>

            <form onSubmit={handleCreatePromo} className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Promo Code
                </label>
                <input
                  type="text"
                  value={promoForm.code}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))
                  }
                  placeholder="SAVE10"
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Type
                </label>
                <select
                  value={promoForm.type}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, type: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-[#E7EAF0] bg-white px-4 py-3"
                >
                  <option value="percent">Percent</option>
                  <option value="fixed">Fixed Amount</option>
                  <option value="shipping">Free Shipping</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Value
                </label>
                <input
                  type="number"
                  value={promoForm.value}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, value: e.target.value }))
                  }
                  placeholder={
                    promoForm.type === "percent"
                      ? "10"
                      : promoForm.type === "fixed"
                      ? "5"
                      : "0"
                  }
                  disabled={promoForm.type === "shipping"}
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 disabled:bg-[#F8F8F8]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Minimum Subtotal
                </label>
                <input
                  type="number"
                  value={promoForm.minimumSubtotal}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, minimumSubtotal: e.target.value }))
                  }
                  placeholder="0"
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Expiration Date
                </label>
                <input
                  type="date"
                  value={promoForm.expiresAt}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, expiresAt: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Usage Limit
                </label>
                <input
                  type="number"
                  value={promoForm.usageLimit}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, usageLimit: e.target.value }))
                  }
                  placeholder="Leave blank for unlimited"
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Applies To
                </label>
                <select
                  value={promoForm.appliesToType}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      appliesToType: e.target.value,
                      appliesToCategories: [],
                      appliesToProductIds: [],
                    }))
                  }
                  className="w-full rounded-2xl border border-[#E7EAF0] bg-white px-4 py-3"
                >
                  <option value="all">All Products</option>
                  <option value="categories">Specific Categories</option>
                  <option value="products">Specific Products</option>
                </select>
              </div>

              {promoForm.appliesToType === "categories" && (
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-[#5F728B]">
                    Select Categories
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {allCategories.map((category) => (
                      <label
                        key={category}
                        className="flex items-center gap-2 rounded-2xl border border-[#E7EAF0] bg-[#FFF9FC] px-4 py-3"
                      >
                        <input
                          type="checkbox"
                          checked={promoForm.appliesToCategories.includes(category)}
                          onChange={() => handleCategoryToggle(category)}
                        />
                        <span className="text-sm text-[#24324A]">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {promoForm.appliesToType === "products" && (
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-[#5F728B]">
                    Select Products
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {products.map((product) => (
                      <label
                        key={product.id}
                        className="flex items-center gap-2 rounded-2xl border border-[#E7EAF0] bg-[#FFF9FC] px-4 py-3"
                      >
                        <input
                          type="checkbox"
                          checked={promoForm.appliesToProductIds.includes(product.id)}
                          onChange={() => handleProductToggle(product.id)}
                        />
                        <span className="text-sm text-[#24324A]">
                          {product.title}{" "}
                          <span className="text-[#8CA0B8]">({product.category || "No category"})</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                >
                  Create Promo Code
                </button>
              </div>
            </form>
          </div>

          <div className="mb-12 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Pending Seller Promo Codes
              </h2>
              <div className="rounded-full bg-[#F8FBFF] px-4 py-2 text-sm font-semibold text-[#6F829A]">
                {pendingPromoCodes.length} pending
              </div>
            </div>

            {pendingPromoCodes.length === 0 ? (
              <p className="text-[#6F829A]">No seller promo codes waiting for approval.</p>
            ) : (
              <div className="space-y-4">
                {pendingPromoCodes.map((promo) => (
                  <div
                    key={promo.id}
                    className="rounded-[24px] border border-[#F2E8EE] bg-[#FFF9FC] p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#24324A]">{promo.code}</h3>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Seller: {promo.createdByEmail}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Type: {promo.type} | Value: {promo.type === "shipping" ? "Free Shipping" : promo.value}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Scope: {getPromoScopeText(promo)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Minimum subtotal: ${Number(promo.minimumSubtotal || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Expires: {promo.expiresAt ? new Date(promo.expiresAt).toLocaleDateString() : "No expiration"}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Usage: {promo.usageCount || 0} / {promo.usageLimit ?? "Unlimited"}
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleApprovePromo(promo.id)}
                          className="rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleDenyPromo(promo.id)}
                          className="rounded-full border border-[#F4CCD8] bg-[#FFF6F9] px-6 py-3 font-bold text-[#D85E83] hover:bg-[#FDECF3]"
                        >
                          Deny
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mb-12 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">All Promo Codes</h2>
              <p className="mt-2 text-[#6F829A]">
                Admin can see and manage every promo code.
              </p>
            </div>

            {promoCodes.length === 0 ? (
              <p className="text-[#6F829A]">No promo codes created yet.</p>
            ) : (
              <div className="space-y-4">
                {promoCodes.map((promo) => (
                  <div
                    key={promo.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-[#24324A]">{promo.code}</h3>
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#6F829A] border border-[#E7ECF3]">
                            {promo.status}
                          </span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              promo.active
                                ? "bg-[#DFF4FF] text-[#24324A]"
                                : "bg-[#FFF6F9] text-[#D85E83]"
                            }`}
                          >
                            {promo.active ? "active" : "inactive"}
                          </span>
                          {isExpired(promo) && (
                            <span className="rounded-full bg-[#FFF6F9] px-3 py-1 text-xs font-bold text-[#D85E83]">
                              expired
                            </span>
                          )}
                          {isUsageExhausted(promo) && (
                            <span className="rounded-full bg-[#FFF6F9] px-3 py-1 text-xs font-bold text-[#D85E83]">
                              usage limit reached
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm text-[#6F829A]">
                          Created by: {promo.createdByEmail} ({promo.createdByRole})
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Type: {promo.type} | Value: {promo.type === "shipping" ? "Free Shipping" : promo.value}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Scope: {getPromoScopeText(promo)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Minimum subtotal: ${Number(promo.minimumSubtotal || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Expires: {promo.expiresAt ? new Date(promo.expiresAt).toLocaleDateString() : "No expiration"}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Usage: {promo.usageCount || 0} / {promo.usageLimit ?? "Unlimited"}
                        </p>
                      </div>

                      <div>
                        <button
                          onClick={() => handleTogglePromo(promo)}
                          className={`rounded-full px-6 py-3 font-bold ${
                            promo.active
                              ? "border border-[#F4CCD8] bg-[#FFF6F9] text-[#D85E83] hover:bg-[#FDECF3]"
                              : "bg-[#7CC8F8] text-white hover:bg-[#67bced]"
                          }`}
                        >
                          {promo.active ? "Set Inactive" : "Set Active"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Pending Product Questions
              </h2>
              <div className="rounded-full bg-[#F8FBFF] px-4 py-2 text-sm font-semibold text-[#6F829A]">
                {pendingQuestions.length} pending
              </div>
            </div>

            {pendingQuestions.length === 0 ? (
              <p className="text-[#6F829A]">
                No pending product questions right now.
              </p>
            ) : (
              <div className="space-y-5">
                {pendingQuestions.map((question) => (
                  <div
                    key={question.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8CA0B8]">
                      {question.productTitle || "Product"}
                    </p>
                    <p className="mt-2 font-bold text-[#24324A]">
                      {question.askedByEmail || "Customer"}
                    </p>
                    <p className="mt-2 text-[#5F728B]">
                      {question.questionText || ""}
                    </p>

                    <textarea
                      value={replyInputs[question.id] || ""}
                      onChange={(e) =>
                        setReplyInputs((prev) => ({
                          ...prev,
                          [question.id]: e.target.value,
                        }))
                      }
                      placeholder="Write an answer..."
                      rows={3}
                      className="mt-4 w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                    />

                    <button
                      onClick={() => handleAnswerQuestion(question.id)}
                      className="mt-4 rounded-full bg-[#24324A] px-6 py-3 font-bold text-white hover:opacity-95"
                    >
                      Submit Answer
                    </button>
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

export default AdminPage;