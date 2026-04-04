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
    if (imageFile) {
      const imageRef = ref(storage, `products/${productId}_${imageFile.name}`);
      await uploadBytes(imageRef, imageFile);
      alert("image upload worked");
      imageUrl = await getDownloadURL(imageRef);
      alert("image url worked");
    }

    await addDoc(collection(db, "products"), {
      productId,
      title: title.trim(),
      description: description.trim(),
      brand: brand.trim(),
      category,
      price: Number(price),
      previousPrice: null,
      sellerId: user.uid,
      sellerEmail: user.email || "",
      images: imageUrl ? [imageUrl] : [],
      variations,
      createdAt: serverTimestamp(),
      status: "pending",
      approvedAt: null,
      approvedBy: null,
    });

    navigate("/sell");
  } catch (error) {
    console.error("Product creation failed:", error);
    alert(error.code || error.message);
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

  const previewImage = imageFile ? URL.createObjectURL(imageFile) : imageUrlInput;

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate("/sell")}
            className="mb-6 rounded-full border border-[#E9EDF4] bg-white px-5 py-3 font-semibold text-[#5F728B] shadow-sm transition-all hover:bg-[#FDECF3]"
          >
            ← Back to Seller Center
          </button>

          <div className="mb-8">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
              Sell an Item
            </h1>
            <p className="mt-2 text-lg text-[#6F829A]">
              Create a polished product listing with images, pricing, and variations.
            </p>
          </div>

          <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_20px_50px_rgba(36,50,74,0.08)] backdrop-blur-sm sm:p-8">
            <form onSubmit={handleCreateProduct} className="grid gap-4">
              <input
                type="text"
                placeholder="Product title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />

              <textarea
                placeholder="Product description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />

              <input
                type="text"
                placeholder="Brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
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
                className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />

              <div className="mt-2 rounded-[24px] bg-[#FFF9FC] p-5">
                <label className="mb-3 block text-lg font-bold text-[#24324A]">
                  Product image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setImageFile(file);
                  }}
                  className="mb-4 block w-full cursor-pointer rounded-2xl border border-[#E7EAF0] bg-white p-3 file:mr-4 file:rounded-full file:border-0 file:bg-[#DFF4FF] file:px-4 file:py-2 file:font-semibold file:text-[#24324A]"
                />

                <div className="my-3 text-center font-bold text-[#8CA0B8]">OR</div>

                <input
                  type="text"
                  placeholder="Paste image URL (https://...)"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                {previewImage && (
                  <div className="mt-5 flex justify-center">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="h-[220px] w-[220px] rounded-[22px] border border-[#F1E7EC] bg-white object-contain p-3 shadow-sm"
                    />
                  </div>
                )}
              </div>

              <div className="mt-2 rounded-[24px] bg-[#F8FCFF] p-5">
                <h3 className="mb-4 text-xl font-extrabold text-[#24324A]">
                  Product Variations
                </h3>

                <div className="grid gap-4 md:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Color"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />

                  {requiresSize && (
                    <input
                      type="text"
                      placeholder="Size"
                      value={sizeInput}
                      onChange={(e) => setSizeInput(e.target.value)}
                      className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                    />
                  )}

                  <input
                    type="number"
                    placeholder="Stock"
                    value={stockInput}
                    onChange={(e) => setStockInput(e.target.value)}
                    className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddVariation}
                  className="mt-4 rounded-full border border-[#E7ECF3] bg-white px-6 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
                >
                  Add Variation
                </button>

                {variations.length > 0 && (
                  <div className="mt-5 space-y-3">
                    {variations.map((variation, index) => (
                      <div
                        key={index}
                        className="rounded-2xl border border-white/70 bg-white px-4 py-3 text-[#5F728B] shadow-sm"
                      >
                        Color: <span className="font-semibold text-[#24324A]">{variation.color}</span>
                        {variation.size && (
                          <>
                            {" "}• Size:{" "}
                            <span className="font-semibold text-[#24324A]">{variation.size}</span>
                          </>
                        )}
                        {" "}• Stock:{" "}
                        <span className="font-semibold text-[#24324A]">{variation.stock}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="mt-4 rounded-full bg-[#7CC8F8] px-6 py-4 text-lg font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Create Product
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductCreation;