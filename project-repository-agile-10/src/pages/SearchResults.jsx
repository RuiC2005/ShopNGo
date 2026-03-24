import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";

function SearchResults() {
  const [results, setResults] = useState([]);
  const [sortOrder, setSortOrder] = useState("relevance");
  const [quantities, setQuantities] = useState({});
  const { addToCart } = useCart();

  const query = new URLSearchParams(useLocation().search).get("q") || "";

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
    const searchProducts = async () => {
      const snapshot = await getDocs(collection(db, "products"));

      const products = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const filtered = products.filter(
        (p) =>
          p.title?.toLowerCase().includes(query.toLowerCase()) ||
          p.description?.toLowerCase().includes(query.toLowerCase()) ||
          p.brand?.toLowerCase().includes(query.toLowerCase()) ||
          p.category?.toLowerCase().includes(query.toLowerCase())
      );

      let sorted = [...filtered];

      if (sortOrder === "priceAsc") {
        sorted.sort((a, b) => Number(a.price) - Number(b.price));
      } else if (sortOrder === "priceDesc") {
        sorted.sort((a, b) => Number(b.price) - Number(a.price));
      }

      setResults(sorted);
    };

    searchProducts();
  }, [query, sortOrder]);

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
                Results for "{query}"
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
              {results.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col rounded-[28px] border border-white/70 bg-white/90 p-5 text-[#24324A] shadow-[0_16px_38px_rgba(36,50,74,0.07)]"
                >
                  <div className="mb-4 flex h-[220px] items-center justify-center rounded-[22px] bg-gradient-to-br from-[#F9FCFF] to-[#FFF7FA] p-4">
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
                  </div>

                  <h3 className="mb-2 mt-0 text-lg font-bold text-[#24324A]">
                    {p.title}
                  </h3>

                  <p className="mb-4 text-sm text-[#6F829A] line-clamp-2">
                    {p.description}
                  </p>

                  <div className="mt-auto">
                    <p className="mb-4 text-2xl font-extrabold text-[#24324A]">
                      ${Number(p.price).toFixed(2)}
                    </p>

                    <div className="mb-4 flex items-center gap-3">
                      <span className="text-sm text-[#6F829A]">Qty:</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            updateQuantity(p.id, (quantities[p.id] || 1) - 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F7FB] font-semibold text-[#24324A] transition-colors hover:bg-[#FDECF3]"
                          disabled={(quantities[p.id] || 1) <= 1}
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-medium">
                          {quantities[p.id] || 1}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(p.id, (quantities[p.id] || 1) + 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F7FB] font-semibold text-[#24324A] transition-colors hover:bg-[#DFF4FF]"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddToCart(p)}
                      className="w-full rounded-full bg-[#7CC8F8] px-4 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default SearchResults;