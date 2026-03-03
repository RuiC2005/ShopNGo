import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function BestDeals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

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
    <section className="best-deals">
      <h1 className="best-deals-title">
        Shop the Best Deals
      </h1>
      <p className="best-deals-subtitle">
        Discover amazing products at unbeatable prices.
      </p>
      <p className="best-deals-subtitle">
        Free shipping on orders over $50!
      </p>

      <button className="best-deals-button">
        Shop N GO Now!
      </button>

      <div style={{ marginTop: "3rem" }}>
        <h2>Available Products</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1rem",
              marginTop: "1rem",
            }}
          >
            {products.map((p) => (
              <div
                key={p.id}
                style={{
                  width: "220px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "1rem",
                  background: "#fff",
                }}
              >
                {p.images?.[0] && (
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    style={{
                      width: "100%",
                      height: "150px",
                      objectFit: "cover",
                      borderRadius: "6px",
                    }}
                  />
                )}

                <h3 style={{ marginTop: "0.5rem" }}>
                  {p.title}
                </h3>

                <p>{p.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default BestDeals;