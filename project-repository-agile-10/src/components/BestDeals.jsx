import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function BestDeals({
  searchTerm,
  selectedCategory,
  selectedColor,
  selectedSize,
  inStockOnly,
  sortOption,
  minPrice,
  maxPrice,
}) {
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

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const search = searchTerm.trim().toLowerCase();
      const searchWords = search === "" ? [] : search.split(/\s+/);

      const variations = Array.isArray(product.variations)
        ? product.variations
        : [];

      const variationColors = variations
        .map((variation) => variation?.color || "")
        .filter(Boolean);

      const variationSizes = variations
        .map((variation) => variation?.size || "")
        .filter(Boolean);

      const totalStock = variations.reduce(
        (total, variation) => total + (Number(variation?.stock) || 0),
        0
      );

      const searchableText = `
        ${product.title || ""}
        ${product.description || ""}
        ${product.category || ""}
        ${variationColors.join(" ")}
        ${variationSizes.join(" ")}
      `.toLowerCase();

      const matchesSearch =
        searchWords.length === 0 ||
        searchWords.every((word) => searchableText.includes(word));

      const matchesCategory =
        selectedCategory === "All" ||
        (product.category || "").toLowerCase() === selectedCategory.toLowerCase();

      const matchesColor =
        selectedColor === "All" ||
        variationColors.some(
          (color) => color.toLowerCase() === selectedColor.toLowerCase()
        );

      const matchesSize =
        selectedSize === "All" ||
        variationSizes.some(
          (size) => String(size).toLowerCase() === selectedSize.toLowerCase()
        );

      const matchesPrice = (() => {
        const price = Number(product.price) || 0;
        return price >= minPrice && price <= maxPrice;
      })();

      const matchesStock = !inStockOnly || totalStock > 0;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesColor &&
        matchesSize &&
        matchesPrice &&
        matchesStock
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortOption === "price-low-high") {
        return (Number(a.price) || 0) - (Number(b.price) || 0);
      }

      if (sortOption === "price-high-low") {
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      }

      if (sortOption === "name-a-z") {
        return (a.title || "").localeCompare(b.title || "");
      }

      if (sortOption === "name-z-a") {
        return (b.title || "").localeCompare(a.title || "");
      }

      return 0;
    });

    return sorted;
  }, [
    products,
    searchTerm,
    selectedCategory,
    selectedColor,
    selectedSize,
    minPrice,
    maxPrice,
    inStockOnly,
    sortOption,
  ]);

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

              return (
                <div key={product.id} className="product-card">
                  <img
                    src={imageSrc}
                    alt={product.title || "Product"}
                    className="product-image"
                  />

                  <h3 className="product-title">{product.title}</h3>
                  <p className="product-description">{product.description}</p>
                  <p className="product-price">${product.price ?? "N/A"}</p>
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