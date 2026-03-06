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
    try {
      await deleteDoc(doc(db, "products", productId));
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  return (
    <>
      <Navbar />

      <div style={{ padding: "2rem" }}>
        {/*Back Button */}
        <button
          onClick={() => navigate("/sell")}
          style={{
            marginBottom: "1rem",
            background: "#e0e0e0",
            border: "none",
            padding: "0.5rem 1rem",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          ← Back to Seller Center
        </button>

        <h1 style={{ fontSize: "2rem", color: "blue" }}>
          Your Products
        </h1>

        {loading ? (
          <p>Loading...</p>
        ) : products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              marginTop: "1rem",
            }}
          >
            {products.map((p) => {
              const totalQty =
                p.variations?.colors?.reduce(
                  (sum, c) => sum + (c.stock || 0),
                  0
                ) || 0;

              const isLow = totalQty <= 3;

              return (
                <div
                  key={p.id}
                  style={{
                    width: "250px",
                    border: "1px solid #ccc",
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
                        objectFit: "contain",
                        borderRadius: "4px",
                      }}
                    />
                  )}

                  <h3
                    style={{
                      color: isLow ? "red" : "black",
                      marginTop: "0.5rem",
                    }}
                  >
                    {p.title}
                  </h3>

                  <p>{p.description}</p>

                  <p style={{ fontWeight: "bold", color: "#2563eb" }}>
                    ${p.price}
                  </p>

                  <p
                    style={{
                      fontWeight: "bold",
                      color: isLow ? "red" : "black",
                    }}
                  >
                    Total quantity: {totalQty}{" "}
                    {isLow && "(LOW)"}
                  </p>

                  {p.variations?.colors?.map((c, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.9rem",
                      }}
                    >
                      <span>{c.color}</span>
                      <span>{c.stock} in stock</span>
                    </div>
                  ))}

                  <button
                    onClick={() => handleDelete(p.id)}
                    style={{
                      marginTop: "0.5rem",
                      background: "red",
                      color: "white",
                      border: "none",
                      padding: "0.3rem 0.6rem",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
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