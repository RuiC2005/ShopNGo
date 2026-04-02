import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import PriceDisplay from "../components/PriceDisplay";

function ViewAndTrack() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("newest");

  useEffect(() => {
    const fetchProducts = async () => {
      const user = auth.currentUser;

      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const q = query(
          collection(db, "products"),
          where("sellerId", "==", user.uid)
        );

        const snapshot = await getDocs(q);

        const fetched = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        setProducts(fetched);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  async function handleDelete(productId) {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await deleteDoc(doc(db, "products", productId));
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  function getQty(product) {
    if (Array.isArray(product.variations) && product.variations.length > 0) {
      return product.variations.reduce(
        (sum, variation) => sum + Number(variation.stock || 0),
        0
      );
    }

    if (
      Array.isArray(product.variations?.colors) &&
      product.variations.colors.length > 0
    ) {
      return product.variations.colors.reduce(
        (sum, color) => sum + Number(color.stock || 0),
        0
      );
    }

    return 0;
  }

  const sortedProducts = [...products].sort((a, b) => {
    if (sortOrder === "priceAsc")
      return Number(a.price || 0) - Number(b.price || 0);
    if (sortOrder === "priceDesc")
      return Number(b.price || 0) - Number(a.price || 0);
    if (sortOrder === "qtyAsc") return getQty(a) - getQty(b);
    if (sortOrder === "qtyDesc") return getQty(b) - getQty(a);
    return 0;
  });

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                onClick={() => navigate("/sell")}
                className="mb-4 rounded-full border border-[#E9EDF4] bg-white px-5 py-3 font-semibold text-[#5F728B] shadow-sm transition-all hover:bg-[#FDECF3]"
              >
                ← Back to Seller Center
              </button>

              <h1 className="m-0 text-4xl font-extrabold tracking-tight text-[#24324A]">
                Your Products
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#6F829A]">Sort By:</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="rounded-full border border-[#E7EAF0] bg-white px-4 py-2.5 font-semibold text-[#24324A] focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              >
                <option value="newest">Recently Added</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="qtyAsc">Stock: Low to High</option>
                <option value="qtyDesc">Stock: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-[#6F829A]">Loading products...</p>
          ) : sortedProducts.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-[#E5D8E1] bg-white/90 p-16 text-center text-[#6F829A]">
              <p className="text-lg">You haven't listed any products yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
              {sortedProducts.map((p) => {
                const totalQty = getQty(p);
                const isLow = totalQty <= 3;

                return (
                  <div
                    key={p.id}
                    className="flex flex-col rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_16px_38px_rgba(36,50,74,0.07)] transition-transform hover:-translate-y-1"
                  >
                    {p.images?.[0] && (
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        className="mb-5 block h-[220px] w-full rounded-[22px] bg-[#F9FCFF] p-2.5 object-contain"
                      />
                    )}

                    <h3
                      className={`mb-2 mt-0 text-xl font-bold ${
                        isLow ? "text-[#D85E83]" : "text-[#24324A]"
                      }`}
                    >
                      {p.title}
                    </h3>

                    <p className="mb-3 text-sm text-[#6F829A] line-clamp-2">
                      {p.description}
                    </p>

                    <p className="mb-3 text-lg">
                      <PriceDisplay
                        price={p.price}
                        previousPrice={p.previousPrice}
                        currentClassName="text-lg font-bold text-[#24324A]"
                      />
                    </p>

                    <div
                      className={`mb-4 rounded-2xl p-3 ${
                        isLow ? "bg-[#FFF6F9]" : "bg-[#F8FBFF]"
                      }`}
                    >
                      <p
                        className={`mb-2 font-bold ${
                          isLow ? "text-[#D85E83]" : "text-[#24324A]"
                        }`}
                      >
                        Stock: {totalQty} {isLow && "(Low)"}
                      </p>

                      {Array.isArray(p.variations) && p.variations.length > 0 ? (
                        p.variations.map((variation, idx) => (
                          <div
                            key={idx}
                            className="mb-1 flex justify-between text-sm text-[#6F829A]"
                          >
                            <span>
                              {variation.color || "No color"}
                              {variation.size ? ` / ${variation.size}` : ""}
                            </span>
                            <span className="font-semibold text-[#24324A]">
                              {Number(variation.stock || 0)}
                            </span>
                          </div>
                        ))
                      ) : Array.isArray(p.variations?.colors) &&
                        p.variations.colors.length > 0 ? (
                        p.variations.colors.map((color, idx) => (
                          <div
                            key={idx}
                            className="mb-1 flex justify-between text-sm text-[#6F829A]"
                          >
                            <span>{color.color || "No color"}</span>
                            <span className="font-semibold text-[#24324A]">
                              {Number(color.stock || 0)}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-[#6F829A]">
                          No variations saved
                        </div>
                      )}
                    </div>

                    <div className="mt-auto grid gap-3">
                      <button
                        onClick={() => navigate(`/sell/edit-product/${p.id}`)}
                        className="w-full rounded-full bg-[#7CC8F8] p-3 font-bold text-white transition-all hover:bg-[#67bced]"
                      >
                        Edit Product
                      </button>

                      <button
                        onClick={() => handleDelete(p.id)}
                        className="w-full rounded-full border border-[#F4CCD8] bg-[#FFF6F9] p-3 font-bold text-[#D85E83] transition-all hover:bg-[#FDECF3]"
                      >
                        Delete Product
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default ViewAndTrack;