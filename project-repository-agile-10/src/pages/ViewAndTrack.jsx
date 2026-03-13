import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc
} from "firebase/firestore";
import { auth, db } from "../firebase";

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

  // Calculate quantity helper
  const getQty = (p) => p.variations?.colors?.reduce((sum, c) => sum + (c.stock || 0), 0) || 0;

  // Sorted products
  const sortedProducts = [...products].sort((a, b) => {
    if (sortOrder === "priceAsc") return Number(a.price) - Number(b.price);
    if (sortOrder === "priceDesc") return Number(b.price) - Number(a.price);
    if (sortOrder === "qtyAsc") return getQty(a) - getQty(b);
    if (sortOrder === "qtyDesc") return getQty(b) - getQty(a);
    return 0; // newest/default based on fetch order
  });

  return (
    <>
      <Navbar />

      <div className="p-8 bg-gray-50 min-h-[70vh]">
        <div className="flex justify-between items-center mb-8 flex-wrap gap-4 max-w-[1280px] mx-auto">
          <div>
            <button
              onClick={() => navigate("/sell")}
              className="mb-4 bg-gray-200 text-gray-700 border-none py-2 px-4 rounded-lg cursor-pointer font-semibold inline-flex items-center gap-1.5 hover:bg-gray-300 transition-colors"
            >
              ← Back to Seller Center
            </button>
            <h1 className="text-[32px] font-extrabold text-gray-900 m-0">
              Your Products
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-500">Sort By:</span>
            <select 
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700"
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
          <p className="text-gray-500 text-center p-8">Loading products...</p>
        ) : sortedProducts.length === 0 ? (
          <div className="text-center p-16 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300 max-w-[1280px] mx-auto">
            <p className="text-lg">You haven't listed any products yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6 max-w-[1280px] mx-auto">
            {sortedProducts.map((p) => {
              const totalQty = getQty(p);

              const isLow = totalQty <= 3;

              return (
                <div key={p.id} className="bg-white rounded-2xl p-6 shadow-[0_4px_12px_rgba(0,0,0,0.08)] flex flex-col text-left transition-transform hover:-translate-y-1">
                  {p.images?.[0] && (
                    <img src={p.images[0]} alt={p.title} className="w-full h-[220px] object-contain block mb-5 bg-gray-50 rounded-xl p-2.5" />
                  )}

                  <h3 className={`mt-0 mb-2 text-xl font-bold ${isLow ? 'text-red-600' : 'text-gray-900'}`}>
                    {p.title}
                  </h3>

                  <p className="text-gray-500 m-0 mb-3 text-sm line-clamp-2 w-full text-left">{p.description}</p>

                  <p className="font-bold text-blue-600 text-[18px] m-0 mb-3">
                    ${Number(p.price).toFixed(2)}
                  </p>

                  <div className={`p-3 rounded-lg mb-3 ${isLow ? 'bg-red-50' : 'bg-gray-100'}`}>
                    <p className={`font-bold m-0 mb-2 ${isLow ? 'text-red-600' : 'text-gray-700'}`}>
                      Stock: {totalQty} {isLow && "(Low!)"}
                    </p>
                    {p.variations?.colors?.map((c, idx) => (
                      <div key={idx} className="flex justify-between text-sm text-gray-500 mb-1">
                        <span>{c.color}</span>
                        <span className="font-semibold text-gray-700">{c.stock}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex-grow"></div>

                  <button
                    onClick={() => handleDelete(p.id)}
                    className="bg-red-500 text-white border-none p-2.5 rounded-lg cursor-pointer w-full font-bold transition-colors hover:bg-red-600 active:bg-red-700 mt-2"
                  >
                    Delete Product
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default ViewAndTrack;