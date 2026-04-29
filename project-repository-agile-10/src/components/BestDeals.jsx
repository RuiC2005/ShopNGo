import { useEffect, useMemo, useState } from "react";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  FaTruck,
  FaShieldAlt,
  FaUndo,
  FaHeadset,
  FaStar,
} from "react-icons/fa";
import { useCart } from "../contexts/CartContext";
import ProductBrowserControls from "./ProductBrowserControls";
import { useCompare } from "../hooks/useCompare";
import PriceDisplay from "./PriceDisplay";

function BestDeals({
  selectedCategory,
  setSelectedCategory,
  selectedColor,
  setSelectedColor,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  sortOption,
  setSortOption,
  showFilters,
  setShowFilters,
  minRating,
  setMinRating,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewStats, setReviewStats] = useState({});
  const { addToCart } = useCart();
  const { compareItems, addToCompare, isInCompare, maxCompareItems } =
    useCompare();
  const navigate = useNavigate();
  const compareLockedCategory = compareItems[0]?.category || null;
  const compareSlotsLeft = Math.max(0, maxCompareItems - compareItems.length);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const handleAddToCompare = (product) => {
    const result = addToCompare(product);

    if (!result.success) {
      alert(result.message);
    }
  };

  function getStockCount(product) {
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
        (sum, variation) => sum + Number(variation.stock || 0),
        0
      );
    }

    return typeof product.stock === "number" ? product.stock : 0;
  }

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));

        const fetched = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        const availableProducts = fetched.filter((product) => {
          const status = String(product.status || "approved").toLowerCase();

          if (
            status === "pending" ||
            status === "rejected" ||
            status === "denied" ||
            status === "inactive" ||
            status === "unavailable" ||
            status === "out-of-stock"
          ) {
            return false;
          }

          if (product.available === false || product.isAvailable === false) {
            return false;
          }

          return getStockCount(product) > 0;
        });

        setProducts(availableProducts);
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

  const getProductColors = (product) => {
    if (product.color) return [String(product.color).toLowerCase()];

    if (Array.isArray(product.variations) && product.variations.length > 0) {
      return product.variations
        .map((variation) => String(variation.color || "").toLowerCase())
        .filter(Boolean);
    }

    if (
      Array.isArray(product.variations?.colors) &&
      product.variations.colors.length > 0
    ) {
      return product.variations.colors
        .map((variation) => String(variation.color || "").toLowerCase())
        .filter(Boolean);
    }

    return [];
  };

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    if (selectedCategory && selectedCategory !== "All") {
      filtered = filtered.filter((product) =>
        String(product.category || "")
          .toLowerCase()
          .includes(selectedCategory.toLowerCase())
      );
    }

    filtered = filtered.filter((product) => {
      const price = Number(product.price || 0);
      return price >= Number(minPrice || 0) && price <= Number(maxPrice || 1000);
    });

    if (selectedColor && selectedColor !== "All") {
      filtered = filtered.filter((product) =>
        getProductColors(product).includes(selectedColor.toLowerCase())
      );
    }

    if (minRating > 0) {
      filtered = filtered.filter((product) => {
        const average = reviewStats[product.id]?.average || 0;
        return average >= minRating;
      });
    }

    if (sortOption === "priceAsc") {
      filtered.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortOption === "priceDesc") {
      filtered.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortOption === "ratingDesc") {
      filtered.sort(
        (a, b) =>
          (reviewStats[b.id]?.average || 0) - (reviewStats[a.id]?.average || 0)
      );
    }

    return filtered;
  }, [
    products,
    selectedCategory,
    selectedColor,
    minPrice,
    maxPrice,
    minRating,
    sortOption,
    reviewStats,
  ]);

  return (
    <section className="bg-[#FFF7FB]">
      <div className="px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[32px] border border-white/70 bg-gradient-to-br from-[#DFF4FF] via-white to-[#FDECF3] px-8 py-14 shadow-[0_24px_60px_rgba(124,200,248,0.18)] lg:px-14 lg:py-20">
          <div className="max-w-[650px]">
            <div className="mb-5 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#5F728B] shadow-sm">
              Trending picks • Cute prices • Fast checkout
            </div>

            <h1 className="m-0 text-5xl font-extrabold tracking-tight text-[#24324A] lg:text-[68px] lg:leading-[1.05]">
              Shop the Best Deals
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#5F728B] lg:text-xl">
              Discover amazing products at unbeatable prices with a cleaner and
              more modern shopping experience.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button className="rounded-full bg-[#24324A] px-7 py-3.5 font-bold text-white shadow-[0_12px_28px_rgba(36,50,74,0.20)] transition-all hover:-translate-y-0.5">
                Shop Now
              </button>

              <button
                onClick={() => navigate("/deals")}
                className="rounded-full border border-white/70 bg-white px-7 py-3.5 font-bold text-[#24324A] shadow-[0_12px_28px_rgba(36,50,74,0.08)] transition-all hover:-translate-y-0.5"
              >
                View Deals
              </button>

              <button
                onClick={() => navigate("/compare")}
                className="rounded-full border border-[#E7ECF3] bg-white px-7 py-3.5 font-bold text-[#24324A] shadow-[0_12px_28px_rgba(36,50,74,0.08)] transition-all hover:-translate-y-0.5"
              >
                Compare ({compareItems.length})
              </button>

              <p className="text-sm font-semibold text-[#5F728B]">
                {compareItems.length === 0
                  ? "Compare up to 2 products from the same category."
                  : `Compare locked to ${
                      compareLockedCategory || "this"
                    } category • ${compareSlotsLeft} slot${
                      compareSlotsLeft === 1 ? "" : "s"
                    } left`}
              </p>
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
            <h4 className="m-0 text-lg font-bold text-[#24324A]">
              Free Shipping
            </h4>
            <p className="mt-2 text-sm text-[#7E91A8]">On orders over $50</p>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECF3] text-[#E16A8C]">
              <FaShieldAlt className="h-6 w-6" />
            </div>
            <h4 className="m-0 text-lg font-bold text-[#24324A]">
              Secure Payment
            </h4>
            <p className="mt-2 text-sm text-[#7E91A8]">100% protected</p>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF6E8] text-[#E2A24A]">
              <FaUndo className="h-6 w-6" />
            </div>
            <h4 className="m-0 text-lg font-bold text-[#24324A]">
              Easy Returns
            </h4>
            <p className="mt-2 text-sm text-[#7E91A8]">
              30-day return policy
            </p>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white p-6 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF7FF] text-[#7CC8F8]">
              <FaHeadset className="h-6 w-6" />
            </div>
            <h4 className="m-0 text-lg font-bold text-[#24324A]">
              24/7 Support
            </h4>
            <p className="mt-2 text-sm text-[#7E91A8]">Dedicated support</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <ProductBrowserControls
          sortOption={sortOption}
          setSortOption={setSortOption}
          showFilters={showFilters}
          setShowFilters={setShowFilters}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          selectedColor={selectedColor}
          setSelectedColor={setSelectedColor}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          minRating={minRating}
          setMinRating={setMinRating}
        />

        <h2 className="mb-8 text-2xl font-bold text-[#24324A]">
          Available Products
        </h2>

        {loading ? (
          <p className="text-[#7E91A8]">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-[#7E91A8]">No products available.</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
            {filteredProducts.map((product) => {
              const stats = reviewStats[product.id];
              const average = stats?.average || 0;
              const alreadyInCompare = isInCompare(product.id);
              const normalizedProductCategory = String(
                product.category || ""
              )
                .trim()
                .toLowerCase();
              const normalizedLockedCategory = String(
                compareLockedCategory || ""
              )
                .trim()
                .toLowerCase();
              const wrongCategory =
                compareItems.length > 0 &&
                normalizedLockedCategory &&
                normalizedProductCategory !== normalizedLockedCategory;
              const compareFull =
                compareItems.length >= maxCompareItems && !alreadyInCompare;
              const compareDisabled =
                alreadyInCompare || wrongCategory || compareFull;

              return (
                <div
                  key={product.id}
                  className="relative rounded-[28px] border border-white/70 bg-white p-5 shadow-[0_16px_38px_rgba(36,50,74,0.07)]"
                >
                  <div className="absolute right-5 top-5 z-10 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-sm">
                    <FaStar className="text-[#F5B940]" />
                    <span className="text-sm font-bold text-[#24324A]">
                      {average.toFixed(1)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="mb-4 flex h-[220px] w-full items-center justify-center rounded-[22px] bg-[#F8FBFF] p-4"
                  >
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="text-sm font-semibold text-[#A3B3C3]">
                        No image available
                      </div>
                    )}
                  </button>

                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#8CA0B8]">
                    {product.category || "Featured"}
                  </p>

                  <h3 className="mb-3 text-lg font-bold text-[#24324A]">
                    {product.title}
                  </h3>

                  <p className="mb-4 text-2xl">
                    <PriceDisplay
                      price={product.price}
                      previousPrice={product.previousPrice}
                      currentClassName="text-2xl font-extrabold text-[#24324A]"
                    />
                  </p>

                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full rounded-full bg-[#7CC8F8] px-4 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                  >
                    Add to Cart
                  </button>

                  <button
                    onClick={() => handleAddToCompare(product)}
                    disabled={compareDisabled}
                    className={`mt-3 w-full rounded-full px-4 py-3 font-bold transition-all ${
                      compareDisabled
                        ? "cursor-not-allowed border border-[#D8E5EE] bg-[#F4F8FB] text-[#8CA0B8]"
                        : "border border-[#E7ECF3] bg-white text-[#24324A] hover:bg-[#EEF7FF]"
                    }`}
                  >
                    {alreadyInCompare
                      ? "Added to Compare"
                      : compareFull
                      ? "Compare list full"
                      : wrongCategory
                      ? `Only ${compareLockedCategory || "matching"} category`
                      : "Add to Compare"}
                  </button>

                  <button
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="mt-3 w-full rounded-full border border-[#E7ECF3] bg-white px-4 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
                  >
                    View Product
                  </button>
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