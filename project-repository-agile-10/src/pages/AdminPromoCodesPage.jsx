import Navbar from "../components/Navbar";
import { useEffect, useMemo, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  updateDoc,
  doc,
  setDoc,
  serverTimestamp,
  getDoc,
  orderBy,
  getDocs,
} from "firebase/firestore";
import { useAuthUser } from "../hooks/useAuthUser";
import { Link } from "react-router-dom";

function AdminPromoCodesPage() {
  const { user } = useAuthUser();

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
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setProducts(list);
      } catch (error) {
        console.error("Error loading products:", error);
      }
    };

    fetchProducts();
  }, []);

  const pendingPromoCodes = useMemo(
    () => promoCodes.filter((promo) => promo.status === "pending"),
    [promoCodes]
  );

  const allCategories = useMemo(() => {
    return [...new Set(products.map((p) => p.category).filter(Boolean))].sort();
  }, [products]);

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
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
                Promo Codes
              </h1>
              <p className="text-[#6F829A]">
                Create promo codes and review pending seller promo approvals.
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
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Pending Seller Promo Codes
              </h2>
              <div className="rounded-full bg-[#F8FBFF] px-4 py-2 text-sm font-semibold text-[#6F829A]">
                {pendingPromoCodes.length} pending
              </div>
            </div>

            {pendingPromoCodes.length === 0 ? (
              <p className="text-[#6F829A]">
                No seller promo codes waiting for approval.
              </p>
            ) : (
              <div className="space-y-4">
                {pendingPromoCodes.map((promo) => (
                  <div
                    key={promo.id}
                    className="rounded-[24px] border border-[#F2E8EE] bg-[#FFF9FC] p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#24324A]">
                          {promo.code}
                        </h3>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Seller: {promo.createdByEmail}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Type: {promo.type} | Value:{" "}
                          {promo.type === "shipping"
                            ? "Free Shipping"
                            : promo.value}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Scope: {getPromoScopeText(promo)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Minimum subtotal: $
                          {Number(promo.minimumSubtotal || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Expires:{" "}
                          {promo.expiresAt
                            ? new Date(promo.expiresAt).toLocaleDateString()
                            : "No expiration"}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Usage: {promo.usageCount || 0} /{" "}
                          {promo.usageLimit ?? "Unlimited"}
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
              <h2 className="text-2xl font-bold text-[#24324A]">
                Create Promo Code
              </h2>
              <p className="mt-2 text-[#6F829A]">
                Admin promo codes go live immediately and can target all products,
                categories, or specific products.
              </p>
            </div>

            <form
              onSubmit={handleCreatePromo}
              className="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <div>
                <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                  Promo Code
                </label>
                <input
                  type="text"
                  value={promoForm.code}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      code: e.target.value.toUpperCase(),
                    }))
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
                    setPromoForm((prev) => ({
                      ...prev,
                      type: e.target.value,
                    }))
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
                    setPromoForm((prev) => ({
                      ...prev,
                      value: e.target.value,
                    }))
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
                    setPromoForm((prev) => ({
                      ...prev,
                      minimumSubtotal: e.target.value,
                    }))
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
                    setPromoForm((prev) => ({
                      ...prev,
                      expiresAt: e.target.value,
                    }))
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
                    setPromoForm((prev) => ({
                      ...prev,
                      usageLimit: e.target.value,
                    }))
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
                          checked={promoForm.appliesToCategories.includes(
                            category
                          )}
                          onChange={() => handleCategoryToggle(category)}
                        />
                        <span className="text-sm text-[#24324A]">
                          {category}
                        </span>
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
                          checked={promoForm.appliesToProductIds.includes(
                            product.id
                          )}
                          onChange={() => handleProductToggle(product.id)}
                        />
                        <span className="text-sm text-[#24324A]">
                          {product.title}{" "}
                          <span className="text-[#8CA0B8]">
                            ({product.category || "No category"})
                          </span>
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

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#24324A]">
                All Promo Codes
              </h2>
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
                          <h3 className="text-lg font-bold text-[#24324A]">
                            {promo.code}
                          </h3>
                          <span className="rounded-full border border-[#E7ECF3] bg-white px-3 py-1 text-xs font-bold text-[#6F829A]">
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
                          Type: {promo.type} | Value:{" "}
                          {promo.type === "shipping"
                            ? "Free Shipping"
                            : promo.value}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Scope: {getPromoScopeText(promo)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Minimum subtotal: $
                          {Number(promo.minimumSubtotal || 0).toFixed(2)}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Expires:{" "}
                          {promo.expiresAt
                            ? new Date(promo.expiresAt).toLocaleDateString()
                            : "No expiration"}
                        </p>
                        <p className="mt-1 text-sm text-[#6F829A]">
                          Usage: {promo.usageCount || 0} /{" "}
                          {promo.usageLimit ?? "Unlimited"}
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
        </div>
      </div>
    </>
  );
}

export default AdminPromoCodesPage;