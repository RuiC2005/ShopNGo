import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import {
  collection,
  onSnapshot,
  updateDoc,
  doc,
  query,
  where,
  setDoc,
  getDoc,
  getDocs,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";

function SellerPage() {
  const { user } = useAuthUser();
  const [questions, setQuestions] = useState([]);
  const [replyInputs, setReplyInputs] = useState({});
  const [sellerProducts, setSellerProducts] = useState([]);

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

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, "productQuestions"),
      where("sellerId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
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
        console.error("Error loading seller questions:", error);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, "promoCodes"),
      where("ownerUid", "==", user.uid),
      orderBy("createdAt", "desc")
    );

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
        console.error("Error loading seller promo codes:", error);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(collection(db, "products"), where("sellerId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setSellerProducts(list);
      },
      (error) => {
        console.error("Error loading seller products:", error);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const pendingQuestions = useMemo(
    () => questions.filter((q) => !q.answerText),
    [questions]
  );

  const sellerCategories = useMemo(() => {
    return [...new Set(sellerProducts.map((p) => p.category).filter(Boolean))].sort();
  }, [sellerProducts]);

  async function handleAnswer(questionId) {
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
        answeredByRole: "seller",
        answeredAt: serverTimestamp(),
      });

      setReplyInputs((prev) => ({
        ...prev,
        [questionId]: "",
      }));
    } catch (error) {
      console.error("Could not submit answer:", error);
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
        status: "pending",
        createdByUid: user.uid,
        createdByEmail: user.email,
        createdByRole: "seller",
        ownerUid: user.uid,
        ownerEmail: user.email,
        approvedByUid: "",
        approvedByEmail: "",
        approvedAt: null,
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

      alert("Promo code submitted for admin approval.");
    } catch (error) {
      console.error("Error creating seller promo code:", error);
      alert("Could not create promo code.");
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

  const isExpired = (promo) => {
    if (!promo.expiresAt) return false;
    return new Date(promo.expiresAt) < new Date();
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
      const titles = sellerProducts
        .filter((product) => promo.appliesToProductIds?.includes(product.id))
        .map((product) => product.title);

      return titles.length
        ? `Products: ${titles.join(", ")}`
        : "Specific products";
    }

    return "All your products";
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Seller Center
            </h1>
            <p className="text-[#6F829A]">
              Manage your listings, create products, promo codes, and answer customer
              questions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF4FF] text-[#54AEE8]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 8v13H3V8" />
                  <path d="M1 3h22v5H1z" />
                  <path d="M10 12h4" />
                </svg>
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#24324A]">
                View & Track Products
              </h2>
              <p className="mb-8 text-[#6F829A]">
                See your active listings, inventory, and product status.
              </p>

              <Link
                className="inline-block w-full rounded-full bg-[#7CC8F8] px-6 py-3 text-center font-bold text-white transition-all hover:bg-[#67bced]"
                to="/sell/view-products"
              >
                View Products
              </Link>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECF3] text-[#E16A8C]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#24324A]">
                Create & List a Product
              </h2>
              <p className="mb-8 text-[#6F829A]">
                Add a new product with title, price, images, and category.
              </p>

              <Link
                className="inline-block w-full rounded-full bg-[#7CC8F8] px-6 py-3 text-center font-bold text-white transition-all hover:bg-[#67bced]"
                to="/sell/product-creation"
              >
                Create Product
              </Link>
            </div>
          </div>

          <div className="mt-10 mb-10 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">Create Promo Code</h2>
              <p className="mt-2 text-[#6F829A]">
                Seller promo codes require admin approval before customers can use them.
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
                  placeholder={promoForm.type === "percent" ? "10" : promoForm.type === "fixed" ? "5" : "0"}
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
                  <option value="all">All Your Products</option>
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
                    {sellerCategories.map((category) => (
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
                    {sellerProducts.map((product) => (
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
                  Submit Promo Code
                </button>
              </div>
            </form>
          </div>

          <div className="mb-10 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">Your Promo Codes</h2>
              <p className="mt-2 text-[#6F829A]">
                View only the promo codes you created and toggle them active or inactive.
              </p>
            </div>

            {promoCodes.length === 0 ? (
              <p className="text-[#6F829A]">You have not created any promo codes yet.</p>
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

          <div className="mt-10 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Pending Product Questions
              </h2>
              <div className="rounded-full bg-[#F8FBFF] px-4 py-2 text-sm font-semibold text-[#6F829A]">
                {pendingQuestions.length} pending
              </div>
            </div>

            {pendingQuestions.length === 0 ? (
              <p className="text-[#6F829A]">No pending questions right now.</p>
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
                      placeholder="Write your answer..."
                      rows={3}
                      className="mt-4 w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                    />

                    <button
                      onClick={() => handleAnswer(question.id)}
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

export default SellerPage;