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

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setQuantities(prev => ({
      ...prev,
      [productId]: newQuantity
    }));
  };

  const handleAddToCart = (product) => {
    const quantity = quantities[product.id] || 1;
    addToCart(product, quantity);
    // Reset quantity to 1 after adding
    setQuantities(prev => ({
      ...prev,
      [product.id]: 1
    }));
  };

  const query = new URLSearchParams(useLocation().search).get("q") || "";

  useEffect(() => {

    const searchProducts = async () => {

      const snapshot = await getDocs(collection(db, "products"));

      const products = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const filtered = products.filter(p =>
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

      <div className="max-w-[1280px] mx-auto p-8">
        <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
          <h2 className="m-0 text-2xl font-bold text-gray-900">Search Results for &quot;{query}&quot;</h2>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-500">Sort By:</span>
            <select 
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-medium"
            >
              <option value="relevance">Relevance</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="text-center p-16 text-gray-500">
            <h3 className="text-xl font-semibold mb-2 text-gray-700">No products found matching your search.</h3>
            <p className="text-gray-500 m-0">Try using different keywords or checking your spelling.</p>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6 mt-5">
            {results.map(p => (
              <div key={p.id} className="bg-white text-gray-900 rounded-2xl p-4 shadow-[0_4px_12px_rgba(0,0,0,0.08)] text-center flex flex-col items-center">
                {p.images?.[0] && (
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="w-full h-[220px] object-contain bg-white rounded-xl p-2.5"
                  />
                )}

                <h3 className="mt-3 mb-2 text-lg font-semibold text-gray-900">{p.title}</h3>

                <p className="text-gray-500 m-0 mb-3 text-sm line-clamp-2 w-full text-left">
                  {p.description}
                </p>

                <div className="mt-auto w-full text-left">
                  <p className="font-bold text-xl text-blue-600 m-0 mb-3">
                    ${Number(p.price).toFixed(2)}
                  </p>

                  {/* QUANTITY SELECTOR */}
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-sm text-gray-600">Qty:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(p.id, (quantities[p.id] || 1) - 1)}
                        className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold transition-colors"
                        disabled={(quantities[p.id] || 1) <= 1}
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{quantities[p.id] || 1}</span>
                      <button
                        onClick={() => updateQuantity(p.id, (quantities[p.id] || 1) + 1)}
                        className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddToCart(p)}
                    className="w-full bg-[#2A75FF] text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default SearchResults;