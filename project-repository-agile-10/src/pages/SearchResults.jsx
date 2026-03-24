import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";
import { FaStar } from "react-icons/fa";

function SearchResults() {
  const [results, setResults] = useState([]);
  const [sortOrder, setSortOrder] = useState("relevance");
  const [reviewStats, setReviewStats] = useState({});
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const queryText = new URLSearchParams(useLocation().search).get("q") || "";

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  useEffect(() => {
    const searchProducts = async () => {
      const snapshot = await getDocs(collection(db, "products"));

      const products = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      const filtered = products.filter(
        (p) =>
          p.title?.toLowerCase().includes(queryText.toLowerCase()) ||
          p.description?.toLowerCase().includes(queryText.toLowerCase()) ||
          p.brand?.toLowerCase().includes(queryText.toLowerCase()) ||
          p.category?.toLowerCase().includes(queryText.toLowerCase())
      );

      let sorted = [...filtered];

      if (sortOrder === "priceAsc") {
        sorted.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
      } else if (sortOrder === "priceDesc") {
        sorted.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
      }

      setResults(sorted);
    };

    searchProducts();
  }, [queryText, sortOrder]);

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

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#8CA0B8]">
                Search
              </p>
              <h2 className="m-0 text-3xl font-extrabold text-[#24324A]">
                Results for "{queryText}"
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#6F829A]">Sort By:</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="rounded-full border border-[#E7EAF0] bg-white px-4 py-2.5 font-semibold text-[#24324A] focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              >
                <option value="relevance">Relevance</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-[#E5D8E1] bg-white/90 p-16 text-center">
              <h3 className="mb-2 text-xl font-bold text-[#24324A]">
                No products found
              </h3>
              <p className="m-0 text-[#6F829A]">
                Try different keywords or check your spelling.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
              {results.map((p) => {
                const stats = reviewStats[p.id];
                const avg = stats?.average || 0;

                return (
                  <div
                    key={p.id}
                    className="relative flex flex-col rounded-[28px] border border-white/70 bg-white/90 p-5 text-[#24324A] shadow-[0_16px_38px_rgba(36,50,74,0.07)]"
                  >
                    <div className="absolute right-5 top-5 z-10 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-sm">
                      <FaStar className="text-[#F5B940]" />
                      <span className="text-sm font-bold text-[#24324A]">
                        {stats ? avg.toFixed(1) : "0.0"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/product/${p.id}`)}
                      className="mb-4 flex h-[220px] items-center justify-center rounded-[22px] bg-gradient-to-br from-[#F9FCFF] to-[#FFF7FA] p-4"
                    >
                      {p.images?.[0] ? (
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="text-sm font-semibold text-[#A3B3C3]">
                          No image available
                        </div>
                      )}
                    </button>

                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#8CA0B8]">
                      {p.category || "Featured"}
                    </p>

                    <h3 className="mb-4 mt-0 text-lg font-bold text-[#24324A]">
                      {p.title}
                    </h3>

                    <div className="mt-auto">
                      <p className="mb-4 text-2xl font-extrabold text-[#24324A]">
                        ${Number(p.price || 0).toFixed(2)}
                      </p>

                      <button
                        onClick={() => handleAddToCart(p)}
                        className="w-full rounded-full bg-[#7CC8F8] px-4 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                      >
                        Add to Cart
                      </button>

                      <button
                        onClick={() => navigate(`/product/${p.id}`)}
                        className="mt-3 w-full rounded-full border border-[#E7ECF3] bg-white px-4 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
                      >
                        View Product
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

export default SearchResults;