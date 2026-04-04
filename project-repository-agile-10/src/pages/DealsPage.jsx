import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FaTag } from "react-icons/fa";

function DealsPage() {
  const navigate = useNavigate();
  const [promoCodes, setPromoCodes] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, "promoCodes"),
      where("active", "==", true),
      where("status", "==", "approved")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const now = new Date();

        const list = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }))
          .filter((promo) => {
            if (promo.expiresAt && new Date(promo.expiresAt) < now) return false;

            if (
              promo.usageLimit !== null &&
              promo.usageLimit !== undefined &&
              promo.usageCount >= promo.usageLimit
            ) {
              return false;
            }

            return true;
          });

        setPromoCodes(list);
      },
      (error) => {
        console.error("Error loading promo codes:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  const getPromoHeadline = (promo) => {
    if (promo.type === "percent") return `${promo.code} • ${promo.value}% off`;
    if (promo.type === "fixed") return `${promo.code} • $${promo.value} off`;
    return `${promo.code} • Free shipping`;
  };

  const getPromoScopeText = (promo) => {
    if (promo.appliesToType === "categories") {
      return promo.appliesToCategories?.length
        ? `Applies to: ${promo.appliesToCategories.join(", ")}`
        : "Applies to selected categories";
    }

    if (promo.appliesToType === "products") {
      return promo.appliesToProductIds?.length
        ? `Applies to selected products`
        : "Applies to selected products";
    }

    return "Applies to all products";
  };

  const handlePromoClick = (promo) => {
    if (promo.appliesToType === "categories" && promo.appliesToCategories?.length) {
      navigate(
        `/search?promo=${encodeURIComponent(promo.code)}&category=${encodeURIComponent(
          promo.appliesToCategories[0]
        )}`
      );
      return;
    }

    if (promo.appliesToType === "products" && promo.appliesToProductIds?.length) {
      navigate(
        `/search?promo=${encodeURIComponent(
          promo.code
        )}&productIds=${encodeURIComponent(promo.appliesToProductIds.join(","))}`
      );
      return;
    }

    navigate("/ShopNGo/home");
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 overflow-hidden rounded-[32px] border border-white/70 bg-gradient-to-br from-[#DFF4FF] via-white to-[#FDECF3] px-8 py-12 shadow-[0_24px_60px_rgba(124,200,248,0.18)]">
            <div className="max-w-[760px]">
              <div className="mb-5 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#5F728B] shadow-sm">
                Active promo codes • Fresh deals
              </div>

              <h1 className="text-5xl font-extrabold tracking-tight text-[#24324A] lg:text-[62px] lg:leading-[1.05]">
                Current Deals
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-[#5F728B]">
                Browse available promo codes and use them at checkout when your
                cart matches the promotion.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  onClick={() => navigate("/ShopNGo/home")}
                  className="rounded-full bg-[#24324A] px-7 py-3.5 font-bold text-white shadow-[0_12px_28px_rgba(36,50,74,0.20)] transition-all hover:-translate-y-0.5"
                >
                  Return Home
                </button>

                <button
                  onClick={() => navigate("/ShopNGo/home")}
                  className="rounded-full border border-white/70 bg-white px-7 py-3.5 font-bold text-[#24324A] shadow-[0_12px_28px_rgba(36,50,74,0.08)] transition-all hover:-translate-y-0.5"
                >
                  Shop Now
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDECF3] text-[#E16A8C]">
                <FaTag className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#24324A]">
                  Available Promo Codes
                </h2>
                <p className="text-sm text-[#6F829A]">
                  Click a promo to view eligible items.
                </p>
              </div>
            </div>

            {promoCodes.length === 0 ? (
              <p className="text-[#6F829A]">No active promo codes right now.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {promoCodes.map((promo) => (
                  <button
                    key={promo.id}
                    type="button"
                    onClick={() => handlePromoClick(promo)}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5 text-left transition-all hover:-translate-y-0.5 hover:bg-white"
                  >
                    <h3 className="text-lg font-bold text-[#24324A]">
                      {getPromoHeadline(promo)}
                    </h3>

                    <p className="mt-3 text-sm text-[#6F829A]">
                      {getPromoScopeText(promo)}
                    </p>

                    <p className="mt-3 text-sm text-[#6F829A]">
                      Minimum subtotal: $
                      {Number(promo.minimumSubtotal || 0).toFixed(2)}
                    </p>

                    <p className="mt-3 text-sm text-[#6F829A]">
                      Expires:{" "}
                      {promo.expiresAt
                        ? new Date(promo.expiresAt).toLocaleDateString()
                        : "No expiration"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default DealsPage;