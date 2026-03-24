import { useEffect, useMemo, useState } from "react";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { FaTruck, FaShieldAlt, FaUndo, FaHeadset, FaStar } from "react-icons/fa";
import { useCart } from "../contexts/CartContext";

function BestDeals({
  searchTerm,
  selectedCategory,
  minPrice,
  maxPrice,
  inStockOnly,
  sortOption,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState({});
  const [reviewStats, setReviewStats] = useState({});
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setQuantities((prev) => ({
      ...prev,
      [productId]: newQuantity,
    }));
  };

  const handleAddToCart = (product) => {
    const quantity = quantities[product.id] || 1;
    addToCart(product, quantity);

    setQuantities((prev) => ({
      ...prev,
      [product.id]: 1,
    }));
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));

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

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "reviews"), (snapshot) => {
      const grouped = {};

      snapshot.forEach((docSnap) => {
        const review = docSnap.data();
        const productId = review.productId;
        const rating = Number(review.rating || 0);

        if (!grouped[productId]) {
          grouped[productId] = {
            total: 0,
            count: 0,
            average: 0,
          };
        }

        grouped[productId].total += rating;
        grouped[productId].count += 1;
        grouped[productId].average =
          grouped[productId].total / grouped[productId].count;
      });

      setReviewStats(grouped);
    });

    return () => unsubscribe();
  }, []);

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    if (selectedCategory && selectedCategory !== "All") {
      filtered = filtered.filter((p) =>
        (p.category || "")
          .toLowerCase()
          .includes(selectedCategory.toLowerCase())
      );
    }

    if (searchTerm?.trim()) {
      const query = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title?.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.brand?.toLowerCase().includes(query) ||
          p.category?.toLowerCase().includes(query)
      );
    }

    filtered = filtered.filter((p) => {
      const price = Number(p.price || 0);
      return price >= Number(minPrice || 0) && price <= Number(maxPrice || 100000);
    });

    if (inStockOnly) {
      filtered = filtered.filter((p) => {
        if (Array.isArray(p.variations?.colors) && p.variations.colors.length > 0) {
          return p.variations.colors.some((v) => Number(v.stock || 0) > 0);
        }
        if (Array.isArray(p.variations) && p.variations.length > 0) {
          return p.variations.some((v) => Number(v.stock || 0) > 0);
        }
        return true;
      });
    }

    if (sortOption === "priceLowToHigh") {
      filtered.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortOption === "priceHighToLow") {
      filtered.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }

    return filtered;
  }, [products, selectedCategory, searchTerm, minPrice, maxPrice, inStockOnly, sortOption]);

  const scrollToProducts = () => {
    const section = document.getElementById("available-products");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="bg-transparent">
      <div className="px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[32px] border border-white/70 bg-gradient-to-br from-[#DFF4FF] via-white to-[#FDECF3] px-8 py-14 shadow-[0_24px_60px_rgba(124,200,248,0.18)] lg:px-14 lg:py-20">
          <div className="max-w-[650px]">
            <div className="mb-5 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#5F728B] shadow-sm">
              Trending picks • Cute prices • Fast checkout
            </div>

            <h1 className="m-0 text-5xl font-extrabold tracking-tight text-[#24324A] lg:text-[68px] lg:leading-[1.05]">
              A softer, smarter way to shop online
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#5F728B] lg:text-xl">
              Discover stylish finds, trusted essentials, and everyday deals in a clean shopping
              experience designed to feel modern, friendly, and easy to use.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                onClick={scrollToProducts}
                className="rounded-full bg-[#24324A] px-7 py-3.5 font-bold text-white shadow-[0_12px_28px_rgba(36,50,74,0.20)] transition-all hover:-translate-y-0.5"
              >
                Shop Now
              </button>

              <button
                onClick={scrollToProducts}
                className="rounded-full border border-white/70 bg-white px-7 py-3.5 font-bold text-[#24324A] shadow-[0_12px_28px_rgba(36,50,74,0.08)] transition-all hover:-translate-y-0.5"
              >
                View Deals
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF4FF] text-[#54AEE8]">
              <FaTruck className="h-6 w-6" />
            </div>
            <h4 className="m-0 text-lg font-bold text-[#24324A]">Free Shipping</h4>
            <p className="mt-2 text-sm text-[#7E91A8]">On orders over $50 across qualifying items.</p>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECF3] text-[#E16A8C]">
              <FaShieldAlt className="h-6 w-6" />
            </div>
            <h4 className="m-0 text-lg font-bold text-[#24324A]">Secure Payment</h4>
            <p className="mt-2 text-sm text-[#7E91A8]">Protected checkout with a smoother buying flow.</p>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF6E8] text-[#E2A24A]">
              <FaUndo className="h-6 w-6" />
            </div>
            <h4 className="m-0 text-lg font-bold text-[#24324A]">Easy Returns</h4>
            <p className="mt-2 text-sm text-[#7E91A8]">Simple return support to make ordering feel safer.</p>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF7FF] text-[#7CC8F8]">
              <FaHeadset className="h-6 w-6" />
            </div>
            <h4 className="m-0 text-lg font-bold text-[#24324A]">24/7 Support</h4>
            <p className="mt-2 text-sm text-[#7E91A8]">Helpful support when customers need assistance.</p>
          </div>
        </div>
      </div>

      <div id="available-products" className="mx-auto max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#8CA0B8]">
              Available products
            </p>
            <h2 className="m-0 text-3xl font-extrabold text-[#24324A]">Popular picks for shoppers</h2>
          </div>

          <div className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#7E91A8] shadow-sm">
            {filteredProducts.length} product{filteredProducts.length === 1 ? "" : "s"}
          </div>
        </div>

        {loading ? (
          <p className="text-[#7E91A8]">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-[#D7E7F3] bg-white p-10 text-center text-[#7E91A8]">
            No products available.
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6">
            {filteredProducts.map((p) => {
              const stats = reviewStats[p.id];
              const avg = stats?.average || 0;

              return (
                <div
                  key={p.id}
                  className="relative flex flex-col rounded-[28px] border border-white/70 bg-white p-5 shadow-[0_16px_38px_rgba(36,50,74,0.07)] transition-all hover:-translate-y-1 hover:shadow-[0_22px_46px_rgba(36,50,74,0.12)]"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${p.id}`)}
                    className="absolute inset-0 z-0 rounded-[28px]"
                    aria-label={`Open ${p.title}`}
                  />

                  <div className="relative z-10">
                    <div className="absolute right-0 top-0 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-sm">
                      <FaStar className="text-[#F5B940]" />
                      <span className="text-sm font-bold text-[#24324A]">
                        {stats ? avg.toFixed(1) : "0.0"}
                      </span>
                    </div>

                    <div className="mb-4 flex h-[220px] items-center justify-center rounded-[22px] bg-gradient-to-br from-[#F9FCFF] to-[#FFF7FA] p-4">
                      {p.images?.[0] ? (
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="text-sm font-semibold text-[#A3B3C3]">No image available</div>
                      )}
                    </div>

                    <div className="mb-2">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#8CA0B8]">
                        {p.category || "Featured"}
                      </p>
                      <h3 className="m-0 text-lg font-extrabold text-[#24324A]">{p.title}</h3>
                    </div>

                    <p className="mb-2 text-sm text-[#8CA0B8]">
                      {stats?.count ? `${stats.count} review${stats.count === 1 ? "" : "s"}` : "No reviews yet"}
                    </p>

                    <p className="mb-4 text-sm leading-6 text-[#7E91A8] line-clamp-2">
                      {p.description}
                    </p>

                    <div className="mt-auto">
                      <p className="mb-4 text-2xl font-extrabold text-[#24324A]">
                        ${p.price ?? "N/A"}
                      </p>

                      <div
                        className="mb-4 flex items-center justify-between rounded-2xl bg-[#F8FBFF] px-3 py-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-sm font-semibold text-[#6F829A]">Qty</span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(p.id, (quantities[p.id] || 1) - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#24324A] shadow-sm transition-colors hover:bg-[#FDECF3]"
                            disabled={(quantities[p.id] || 1) <= 1}
                          >
                            -
                          </button>

                          <span className="w-8 text-center font-bold text-[#24324A]">
                            {quantities[p.id] || 1}
                          </span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(p.id, (quantities[p.id] || 1) + 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#24324A] shadow-sm transition-colors hover:bg-[#DFF4FF]"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(p);
                        }}
                        className="w-full rounded-full bg-[#7CC8F8] py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                      >
                        Add to Cart
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/product/${p.id}`);
                        }}
                        className="mt-3 w-full rounded-full border border-[#E7ECF3] bg-white py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
                      >
                        View Product
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default BestDeals;