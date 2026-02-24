import { useState } from "react";
import Navbar from "../components/Navbar";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

function ProductCreation() {
  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // keeping your current single-image preview approach
  const [imageUrl, setImageUrl] = useState("");

  // Color variations state (color + stock)
  const [colorInput, setColorInput] = useState("");
  const [stockInput, setStockInput] = useState("");
  const [colorOptions, setColorOptions] = useState([]); // [{ color: "Red", stock: 10 }]

  // Saved products (in-memory for now)
  const [products, setProducts] = useState([]);

  const handleCreateProduct = async (e) => {
  e.preventDefault();

  if (!title.trim() || !description.trim()) {
    alert("Title and description are required.");
    return;
  }

  const user = auth.currentUser;

  if (!user) {
    alert("You must be logged in.");
    return;
  }

  try {
    await addDoc(collection(db, "products"), {
      title: title.trim(),
      description: description.trim(),
      sellerId: user.uid,
      sellerEmail: user.email,
      images: imageUrl ? [imageUrl] : [],
      variations: {
        colors: colorOptions,
      },
      createdAt: serverTimestamp(),
    });

    alert("Product saved to database!");

    // Clear form
    setTitle("");
    setDescription("");
    setImageUrl("");
    setColorInput("");
    setStockInput("");
    setColorOptions([]);

  } catch (error) {
    alert(error.message);
  }
};

  const handleDelete = (id) => {
    // optional cleanup for file preview URLs
    const productToDelete = products.find((p) => p.id === id);
    if (productToDelete?.images?.length) {
      productToDelete.images.forEach((url) => {
        // revoke only if it's a blob url
        if (typeof url === "string" && url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    }

    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddColor = () => {
    const color = colorInput.trim();
    const stock = Number(stockInput);

    if (!color) return alert("Color is required.");
    if (Number.isNaN(stock) || stock < 0) return alert("Stock must be 0 or more.");

    const exists = colorOptions.some(
      (c) => c.color.toLowerCase() === color.toLowerCase()
    );
    if (exists) return alert("That color already exists.");

    setColorOptions((prev) => [...prev, { color, stock }]);
    setColorInput("");
    setStockInput("");
  };

  return (
    <>
      <Navbar />
      

      <div className="admin-page">
        <div className="admin-header">
          <h1 className="admin-title">Sell an Item</h1>
          <p className="admin-subtitle">
            Create product listings with descriptions, images, and variations.
          </p>
        </div>

        {/* Create Product Form */}
        <div className="admin-card">
          <h2 style={{ marginBottom: "10px" }}>Create Product</h2>

          <form
            onSubmit={handleCreateProduct}
            style={{ display: "grid", gap: "10px" }}
          >
            <input
              type="text"
              placeholder="Product title (required)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />

            <textarea
              placeholder="Product description (required)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              style={{
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />

            {/* Single image file upload (preview) */}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const imagePreview = URL.createObjectURL(file);
                  setImageUrl(imagePreview);
                }
              }}
              style={{
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />

            <h3 style={{ margin: "8px 0" }}>Color Variations</h3>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Color (e.g., Red)"
                value={colorInput}
                onChange={(e) => setColorInput(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                }}
              />

              <input
                type="number"
                placeholder="Stock (e.g., 10)"
                value={stockInput}
                onChange={(e) => setStockInput(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  width: "150px",
                }}
                min="0"
              />

              <button type="button" className="admin-btn" onClick={handleAddColor}>
                Add Color
              </button>
            </div>

            {colorOptions.length > 0 && (
              <div style={{ marginTop: "10px", display: "grid", gap: "8px" }}>
                {colorOptions.map((c, idx) => (
                  <div
                    key={`${c.color}-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px",
                      border: "1px solid #e6e6e6",
                      borderRadius: "10px",
                    }}
                  >
                    <span>
                      <strong>{c.color}</strong> — stock: {c.stock}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setColorOptions((prev) => prev.filter((_, i) => i !== idx))
                      }
                      style={{
                        padding: "6px 10px",
                        borderRadius: "8px",
                        border: "1px solid #ccc",
                        background: "white",
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button className="admin-btn" type="submit">
              Save Product
            </button>
          </form>
        </div>

      </div>
    </>
  );
}

export default ProductCreation;