import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import Navbar from "../components/Navbar";

function SearchResults() {

  const [results, setResults] = useState([]);

  const query = new URLSearchParams(useLocation().search).get("q");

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

      setResults(filtered);
    };

    searchProducts();

  }, [query]);

  return (
    <>
      <Navbar />

      <div style={{ padding: "2rem" }}>
        <h2>Search Results for "{query}"</h2>

        {results.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {results.map(p => (
              <div key={p.id} style={{
                width: "220px",
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "1rem"
              }}>

                {p.images?.[0] && (
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    style={{
                      width: "100%",
                      height: "150px",
                      objectFit: "contain"
                    }}
                  />
                )}

                <h3>{p.title}</h3>

                <p>{p.description}</p>

                <p style={{ fontWeight: "bold", color: "#2563eb" }}>
                  ${p.price}
                </p>

              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default SearchResults;