import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db, storage } from "../firebase";

import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

function ProductCreation() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState("");

  const [colorInput, setColorInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");
  const [stockInput, setStockInput] = useState("");

  const [variations, setVariations] = useState([]);

  const requiresSize =
    category === "Clothing & Apparel" ||
    category === "Shoes & Footwear";

  const generateProductId = () => {
    return Math.floor(10000000 + Math.random() * 90000000).toString();
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Title and description are required.");
      return;
    }

    if (!brand.trim()) {
      alert("Brand is required.");
      return;
    }

    if (!category.trim()) {
      alert("Category is required.");
      return;
    }

    if (!price || Number(price) <= 0) {
      alert("Price must be provided.");
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      alert("You must be logged in.");
      return;
    }

    const productId = generateProductId();

    let imageUrl = imageUrlInput.trim();

    try {

      /* FILE UPLOAD TAKES PRIORITY */
      if (imageFile) {

        const imageRef = ref(
          storage,
          `products/${productId}_${imageFile.name}`
        );

        await uploadBytes(imageRef, imageFile);

        imageUrl = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, "products"), {
        productId,
        title: title.trim(),
        description: description.trim(),
        brand: brand.trim(),
        category,
        price: Number(price),
        sellerId: user.uid,
        sellerEmail: user.email,
        images: imageUrl ? [imageUrl] : [],
        variations,
        createdAt: serverTimestamp(),
      });

      alert("Product saved!");
      navigate("/sell");

    } catch (error) {
      alert(error.message);
    }
  };

  const handleAddVariation = () => {
    const color = colorInput.trim();
    const size = sizeInput.trim();
    const stock = Number(stockInput);

    if (!color) {
      alert("Color required.");
      return;
    }

    if (requiresSize && !size) {
      alert("Size required for this category.");
      return;
    }

    if (Number.isNaN(stock) || stock < 0) {
      alert("Invalid stock.");
      return;
    }

    setVariations((prev) => [
      ...prev,
      {
        color,
        size: requiresSize ? size : null,
        stock,
      },
    ]);

    setColorInput("");
    setSizeInput("");
    setStockInput("");
  };

  const previewImage = imageFile
    ? URL.createObjectURL(imageFile)
    : imageUrlInput;

  return (
    <>
      <Navbar />

      <div className="admin-page">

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
          <form onSubmit={handleCreateProduct} style={{ display: "grid", gap: "10px" }}>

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
              type="text"
              placeholder="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select Category</option>
              <option value="Electronics">Electronics</option>
              <option value="Computers & Accessories">Computers & Accessories</option>
              <option value="Phones & Tablets">Phones & Tablets</option>
              <option value="Clothing & Apparel">Clothing & Apparel</option>
              <option value="Shoes & Footwear">Shoes & Footwear</option>
              <option value="Accessories">Accessories</option>
              <option value="Beauty & Personal Care">Beauty & Personal Care</option>
              <option value="Home & Kitchen">Home & Kitchen</option>
              <option value="Furniture">Furniture</option>
              <option value="Sports & Outdoors">Sports & Outdoors</option>
              <option value="Toys & Games">Toys & Games</option>
              <option value="Books">Books</option>
              <option value="Automotive">Automotive</option>
              <option value="Office Supplies">Office Supplies</option>
              <option value="Jewelry & Watches">Jewelry & Watches</option>
              <option value="Pet Supplies">Pet Supplies</option>
              <option value="Health & Wellness">Health & Wellness</option>
              <option value="Tools & Hardware">Tools & Hardware</option>
              <option value="Video Games">Video Games</option>
              <option value="Grocery & Food">Grocery & Food</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="number"
              placeholder="Product price ($)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />

            <label>Upload product image</label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImageFile(file);
              }}
            />

            <p style={{ textAlign: "center", fontWeight: "bold" }}>OR</p>

            <input
              type="text"
              placeholder="Paste Image URL (https://...)"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
            />

            {previewImage && (
              <img
                src={previewImage}
                alt="Preview"
                style={{
                  width: "200px",
                  marginTop: "10px",
                  borderRadius: "6px",
                  border: "1px solid #ddd"
                }}
              />
            )}

            <h3>Product Variations</h3>

            <input
              type="text"
              placeholder="Color"
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
            />

            {requiresSize && (
              <input
                type="text"
                placeholder="Size"
                value={sizeInput}
                onChange={(e) => setSizeInput(e.target.value)}
              />
            )}

            <input
              type="number"
              placeholder="Stock"
              value={stockInput}
              onChange={(e) => setStockInput(e.target.value)}
            />

            <button type="button" onClick={handleAddVariation}>
              Add Variation
            </button>

            <button type="submit">Save Product</button>

          </form>
        </div>
      </div>
    </>
  );
}

export default ProductCreation;

