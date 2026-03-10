import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function BestDeals({ searchTerm, selectedCategory }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));

        const productsList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setProducts(productsList);
      } catch (error) {
        console.error("Error loading products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const search = searchTerm.trim().toLowerCase();
    const searchWords = search === "" ? [] : search.split(/\s+/);

    const variationColors = Array.isArray(product.variations)
      ? product.variations
          .map((variation) => variation.color || "")
          .join(" ")
          .toLowerCase()
      : "";

    const searchableText = `
      ${product.title || ""}
      ${product.description || ""}
      ${product.category || ""}
      ${variationColors}
    `.toLowerCase();

    const matchesSearch =
      searchWords.length === 0 ||
      searchWords.every((word) => searchableText.includes(word));

    const matchesCategory =
      selectedCategory === "All" ||
      !product.category ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <section className="best-deals">
      <h1 className="best-deals-title">Shop the Best Deals</h1>

      <p className="best-deals-subtitle">
        Discover amazing products at unbeatable prices.
      </p>

      <p className="best-deals-subtitle">
        Free shipping on orders over $50!
      </p>

      <button className="best-deals-button">Shop N GO Now!</button>

      <h2 className="available-products-title">Available Products</h2>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="products-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const imageSrc =
                Array.isArray(product.images) && product.images.length > 0
                  ? product.images[0]
                  : "https://via.placeholder.com/220x180?text=No+Image";

              const colors = Array.isArray(product.variations)
                ? product.variations
                    .map((variation) => variation.color)
                    .filter(Boolean)
                    .join(", ")
                : "N/A";

              const stock = Array.isArray(product.variations)
                ? product.variations.reduce(
                    (total, variation) => total + (variation.stock || 0),
                    0
                  )
                : "N/A";

              return (
                <div key={product.id} className="product-card">
                  <img
                    src={imageSrc}
                    alt={product.title || "Product"}
                    className="product-image"
                  />

                  <h3>{product.title}</h3>
                  <p>{product.description}</p>
                  <p>Category: {product.category || "N/A"}</p>
                  <p>Color: {colors}</p>
                  <p>Stock: {stock}</p>
                  <p>Price: ${product.price ?? "N/A"}</p>
                </div>
              );
            })
          ) : (
            <p>No products found.</p>
          )}
        </div>
      )}
    </section>
  );
}

export default BestDeals;