import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

function ProductCreation() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [colorInput, setColorInput] = useState("");
  const [stockInput, setStockInput] = useState("");
  const [colorOptions, setColorOptions] = useState([]);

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

      alert("Product saved!");

      navigate("/sell"); 

    } catch (error) {
      alert(error.message);
    }
  };

  const handleAddColor = () => {
    const color = colorInput.trim();
    const stock = Number(stockInput);

    if (!color) return alert("Color required.");
    if (Number.isNaN(stock) || stock < 0) return alert("Invalid stock.");

    setColorOptions((prev) => [...prev, { color, stock }]);
    setColorInput("");
    setStockInput("");
  };

  return (
    <>
      <Navbar />

      <div className="admin-page">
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

        <div className="admin-header">
          <h1 className="admin-title">Sell an Item</h1>
          <p className="admin-subtitle">
            Create product listings with descriptions and variations.
          </p>
        </div>

        <div className="admin-card">
          <form
            onSubmit={handleCreateProduct}
            style={{ display: "grid", gap: "10px" }}
          >
            <input
              type="text"
              placeholder="Product title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              placeholder="Product description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setImageUrl(URL.createObjectURL(file));
                }
              }}
            />

            <h3>Color Variations</h3>

            <input
              type="text"
              placeholder="Color"
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
            />

            <input
              type="number"
              placeholder="Stock"
              value={stockInput}
              onChange={(e) => setStockInput(e.target.value)}
              min="0"
            />

            <button type="button" onClick={handleAddColor}>
              Add Color
            </button>

            <button type="submit">Save Product</button>
          </form>
        </div>
      </div>
    </>
  );
}

export default ProductCreation;