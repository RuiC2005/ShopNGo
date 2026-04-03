import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";
import { FaStar } from "react-icons/fa";
import ProductBrowserControls from "../components/ProductBrowserControls";
import { useCompare } from "../hooks/useCompare";
import PriceDisplay from "../components/PriceDisplay";

function SearchResults() {
  const [products, setProducts] = useState([]);
  const [reviewStats, setReviewStats] = useState({});
  const [sortOption, setSortOption] = useState("relevance");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedColor, setSelectedColor] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const { addToCart } = useCart();
  const { compareItems, addToCompare, isInCompare, maxCompareItems } = useCompare();
  const navigate = useNavigate();
  const location = useLocation();

  const compareLockedCategory = compareItems[0]?.category || null;
  const compareSlotsLeft = Math.max(0, maxCompareItems - compareItems.length);

  const searchParams = new URLSearchParams(location.search);
  const queryText = searchParams.get("q") || "";
  const promoCode = searchParams.get("promo") || "";
  const promoCategory = searchParams.get("category") || "";
  const promoProductIds = (searchParams.get("productIds") || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  useEffect(() => {
    if (promoCategory) {
      setSelectedCategory(promoCategory);
    }
  }, [promoCategory]);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const handleAddToCompare = (product) => {
    const result = addToCompare(product);

    if (!result.success) {
      alert(result.message);
    }
  };

  useEffect(() => {
    const searchProducts = async () => {
      const snapshot = await getDocs(collection(db, "products"));

      const fetched = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      setProducts(fetched);
    };

    searchProducts();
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

  const getStockCount = (product) => {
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
  };

  const filteredResults = useMemo(() => {
    let filtered = [...products];

    if (promoProductIds.length > 0) {
      filtered = filtered.filter((product) => promoProductIds.includes(product.id));
    } else if (promoCategory) {
      filtered = filtered.filter(
        (product) =>
          String(product.category || "").toLowerCase() ===
          promoCategory.toLowerCase()
      );
    } else if (queryText) {
      filtered = filtered.filter(
        (product) =>
          product.title?.toLowerCase().includes(queryText.toLowerCase()) ||
          product.description?.toLowerCase().includes(queryText.toLowerCase()) ||
          product.brand?.toLowerCase().includes(queryText.toLowerCase()) ||
          product.category?.toLowerCase().includes(queryText.toLowerCase())
      );
    }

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

    if (inStockOnly) {
      filtered = filtered.filter((product) => getStockCount(product) > 0);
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
    queryText,
    promoCategory,
    promoProductIds,
    selectedCategory,
    selectedColor,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sortOption,
    reviewStats,
  ]);

  const pageTitle = promoCode
    ? `Eligible Items for ${promoCode}`
    : `Search Results for "${queryText}"`;

  const pageSubtitle = promoCode
    ? promoCategory
      ? `Showing items in ${promoCategory} for this promo.`
      : promoProductIds.length > 0
      ? "Showing products eligible for this promo."
      : "Showing items eligible for this promo."
    : compareItems.length === 0
    ? "Compare up to 2 products from the same category."
    : `Compare locked to ${compareLockedCategory || "this"} category • ${compareSlotsLeft} slot${compareSlotsLeft === 1 ? "" : "s"} left`;

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="m-0 text-2xl font-bold text-[#24324A]">
                {pageTitle}
              </h2>
              <p className="mt-2 text-sm font-semibold text-[#5F728B]">
                {pageSubtitle}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate("/ShopNGo/home")}
                className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#EEF7FF]"
              >
                Back Home
              </button>

              <button
                onClick={() => navigate("/compare")}
                className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#EEF7FF]"
              >
                Compare ({compareItems.length})
              </button>
            </div>
          </div>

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
            inStockOnly={inStockOnly}
            setInStockOnly={setInStockOnly}
          />

          {filteredResults.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-[#E5D8E1] bg-white/90 p-16 text-center">
              <h3 className="mb-2 text-xl font-bold text-[#24324A]">
                No products found.
              </h3>
              <p className="m-0 text-[#6F829A]">
                Try different filters or another promo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
              {filteredResults.map((product) => {
                const stats = reviewStats[product.id];
                const average = stats?.average || 0;
                const alreadyInCompare = isInCompare(product.id);
                const normalizedProductCategory = String(product.category || "").trim().toLowerCase();
                const normalizedLockedCategory = String(compareLockedCategory || "").trim().toLowerCase();
                const wrongCategory =
                  compareItems.length > 0 &&
                  normalizedLockedCategory &&
                  normalizedProductCategory !== normalizedLockedCategory;
                const compareFull = compareItems.length >= maxCompareItems && !alreadyInCompare;
                const compareDisabled = alreadyInCompare || wrongCategory || compareFull;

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

                    <h3 className="mb-4 text-lg font-bold text-[#24324A]">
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
      </div>
    </>
  );
}

export default SearchResults;