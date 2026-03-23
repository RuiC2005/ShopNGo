import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { FaTruck, FaShieldAlt, FaUndo, FaHeadset } from "react-icons/fa";
import { useCart } from "../contexts/CartContext";

function BestDeals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));

        const fetched = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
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

  return (
    <section className="bg-white">
      {/* Hero Section */}
      <div className="bg-[#2A75FF] px-8 py-20 lg:py-28 text-white w-full">
        <div className="max-w-[1280px] mx-auto">
          <h1 className="text-5xl lg:text-[64px] font-bold m-0 tracking-tight text-white">
            Shop the Best Deals
          </h1>
          
          <p className="text-lg lg:text-xl mt-6 max-w-2xl opacity-90 leading-relaxed text-white">
            Discover amazing products at unbeatable prices. Free shipping on orders over $50!
          </p>
          
          <div className="flex items-center gap-4 mt-10">
            <button className="bg-white text-[#2A75FF] font-semibold py-3.5 px-6 rounded-xl border-none cursor-pointer flex items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95 shadow-md">
              Shop Now
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
            
            <button className="bg-white text-[#2A75FF] font-semibold py-3.5 px-6 rounded-xl border-none cursor-pointer flex items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95 shadow-md">
              View Deals
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Features Banner */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-[1280px] mx-auto px-8 py-10 flex flex-wrap lg:flex-nowrap justify-between gap-6">
          <div className="flex items-center gap-4 min-w-[200px]">
            <div className="bg-blue-100 p-4 rounded-xl text-[#2A75FF]">
              <FaTruck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 m-0 text-base">Free Shipping</h4>
              <p className="text-sm text-gray-500 m-0 mt-1">On orders over $50</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 min-w-[200px]">
            <div className="bg-blue-100 p-4 rounded-xl text-[#2A75FF]">
              <FaShieldAlt className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 m-0 text-base">Secure Payment</h4>
              <p className="text-sm text-gray-500 m-0 mt-1">100% protected</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 min-w-[200px]">
            <div className="bg-blue-100 p-4 rounded-xl text-[#2A75FF]">
              <FaUndo className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 m-0 text-base">Easy Returns</h4>
              <p className="text-sm text-gray-500 m-0 mt-1">30-day return policy</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 min-w-[200px]">
            <div className="bg-blue-100 p-4 rounded-xl text-[#2A75FF]">
              <FaHeadset className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 m-0 text-base">24/7 Support</h4>
              <p className="text-sm text-gray-500 m-0 mt-1">Dedicated support</p>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-[1280px] mx-auto px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Available Products</h2>

        {loading ? (
          <p className="text-gray-500">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-500">No products available.</p>
        ) : (
          <div className="flex flex-wrap gap-6">
            {products.map((p) => (
              <div
                key={p.id}
                className="w-[240px] border border-gray-200 rounded-xl p-5 bg-white flex flex-col transition-shadow hover:shadow-lg"
              >
                {/* PRODUCT IMAGE (TOP OF CARD) */}
                <img
                  src={p.images[0]}
                  alt={p.title}
                  className="w-full h-[160px] object-contain bg-white mb-4"
                />

                {/* PRODUCT TITLE */}
                <h3 className="m-0 text-lg font-bold text-gray-900">
                  {p.title}
                </h3>

                {/* PRODUCT DESCRIPTION */}
                <p className="mt-2 mb-4 text-sm text-gray-500 line-clamp-2">
                  {p.description}
                </p>

                <div className="flex-grow"></div>

                {/* PRODUCT PRICE */}
                <p className="font-bold text-lg text-gray-900 m-0 mb-3">
                  ${p.price ?? "N/A"}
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

                {/* ADD TO CART BUTTON */}
                <button
                  onClick={() => handleAddToCart(p)}
                  className="w-full bg-[#2A75FF] text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default BestDeals;