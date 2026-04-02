import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { auth, db, storage } from "../firebase";
import { deleteField, doc, getDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

function EditProduct() {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
  const [existingProduct, setExistingProduct] = useState(null);

  const requiresSize =
    category === "Clothing & Apparel" ||
    category === "Shoes & Footwear";

  useEffect(() => {
    async function loadProduct() {
      try {
        const user = auth.currentUser;

        if (!user) {
          alert("You must be signed in.");
          navigate("/account");
          return;
        }

        const productRef = doc(db, "products", productId);
        const snap = await getDoc(productRef);

        if (!snap.exists()) {
          alert("Product not found.");
          navigate("/sell/view-products");
          return;
        }

        const data = snap.data();

        if (data.sellerId !== user.uid) {
          alert("You can only edit your own products.");
          navigate("/sell/view-products");
          return;
        }

        setExistingProduct({ id: snap.id, ...data });

        setTitle(data.title || "");
        setDescription(data.description || "");
        setBrand(data.brand || "");
        setCategory(data.category || "");
        setPrice(data.price ?? "");
        setImageUrlInput(data.images?.[0] || "");

        if (Array.isArray(data.variations) && data.variations.length > 0) {
          setVariations(
            data.variations.map((variation) => ({
              color: variation.color || "",
              size: variation.size || "",
              stock: Number(variation.stock || 0),
            }))
          );
        } else if (
          Array.isArray(data.variations?.colors) &&
          data.variations.colors.length > 0
        ) {
          setVariations(
            data.variations.colors.map((colorRow) => ({
              color: colorRow.color || "",
              size: colorRow.size || "",
              stock: Number(colorRow.stock || 0),
            }))
          );
        } else {
          setVariations([]);
        }
      } catch (error) {
        console.error("Error loading product:", error);
        alert("Failed to load product.");
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [navigate, productId]);

  const previewImage = useMemo(() => {
    if (imageFile) {
      return URL.createObjectURL(imageFile);
    }
    return imageUrlInput;
  }, [imageFile, imageUrlInput]);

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
        size: requiresSize ? size : "",
        stock,
      },
    ]);

    setColorInput("");
    setSizeInput("");
    setStockInput("");
  };

  const handleRemoveVariation = (indexToRemove) => {
    setVariations((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleUpdateVariation = (indexToUpdate, field, value) => {
    setVariations((prev) =>
      prev.map((variation, index) =>
        index === indexToUpdate
          ? {
              ...variation,
              [field]:
                field === "stock" ? Number(value === "" ? 0 : value) : value,
            }
          : variation
      )
    );
  };

  const handleSaveProduct = async (e) => {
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

    if (!existingProduct) {
      alert("Product data is missing.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = imageUrlInput.trim();

      if (imageFile) {
        const storageRef = ref(
          storage,
          `products/${existingProduct.productId || productId}_${imageFile.name}`
        );
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
      }

      const cleanedVariations = variations.map((variation) => ({
        color: variation.color?.trim() || "",
        size: requiresSize ? variation.size?.trim() || "" : "",
        stock: Number(variation.stock || 0),
      }));

      const nextPrice = Number(price);
      const existingPrice = Number(existingProduct.price || 0);
      const priceWasReduced = nextPrice < existingPrice;

      await updateDoc(doc(db, "products", productId), {
        title: title.trim(),
        description: description.trim(),
        brand: brand.trim(),
        category,
        price: nextPrice,
        previousPrice: priceWasReduced ? existingPrice : deleteField(),
        sellerId: user.uid,
        sellerEmail: user.email,
        images: imageUrl ? [imageUrl] : [],
        variations: cleanedVariations,
      });

      alert("Product updated!");
      navigate("/sell/view-products");
    } catch (error) {
      console.error("Update failed:", error);
      alert(error.message || "Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB] p-10 text-[#6F829A]">
          Loading product...
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate("/sell/view-products")}
            className="mb-4 rounded-full border border-[#E9EDF4] bg-white px-5 py-3 font-semibold text-[#5F728B] shadow-sm transition-all hover:bg-[#FDECF3]"
          >
            ← Back to Products
          </button>

          <div className="mb-6">
            <h1 className="m-0 text-[32px] font-extrabold text-[#24324A]">
              Edit Product
            </h1>
            <p className="mt-2 text-[#6F829A]">
              Update your listing details, image, and inventory.
            </p>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <form onSubmit={handleSaveProduct} className="grid gap-4">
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
                rows={4}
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
                className="w-full rounded-2xl border border-[#E7EAF0] bg-white px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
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

              <label className="mt-2 font-semibold text-[#24324A]">
                Upload product image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setImageFile(file);
                }}
                className="cursor-pointer file:mr-4 file:rounded-full file:border-0 file:bg-[#DFF4FF] file:px-4 file:py-2 file:font-semibold file:text-[#24324A]"
              />

              <p className="my-2 text-center font-bold text-[#8CA0B8]">OR</p>

              <input
                type="text"
                placeholder="Paste Image URL (https://...)"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
              />

              {previewImage && (
                <img
                  src={previewImage}
                  alt="Preview"
                  className="mt-2.5 w-[200px] rounded-2xl border border-[#E7EAF0] bg-[#F8FBFF] p-2"
                />
              )}

              <h3 className="mt-4 mb-1 text-xl font-bold text-[#24324A]">
                Product Variations
              </h3>

              {variations.length > 0 && (
                <div className="space-y-3">
                  {variations.map((variation, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-[#E7EAF0] bg-[#F8FBFF] p-4"
                    >
                      <div className="grid gap-3 md:grid-cols-4">
                        <input
                          type="text"
                          value={variation.color}
                          onChange={(e) =>
                            handleUpdateVariation(index, "color", e.target.value)
                          }
                          placeholder="Color"
                          className="rounded-xl border border-[#E7EAF0] px-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                        />

                        {requiresSize ? (
                          <input
                            type="text"
                            value={variation.size}
                            onChange={(e) =>
                              handleUpdateVariation(index, "size", e.target.value)
                            }
                            placeholder="Size"
                            className="rounded-xl border border-[#E7EAF0] px-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                          />
                        ) : (
                          <div />
                        )}

                        <input
                          type="number"
                          value={variation.stock}
                          onChange={(e) =>
                            handleUpdateVariation(index, "stock", e.target.value)
                          }
                          placeholder="Stock"
                          className="rounded-xl border border-[#E7EAF0] px-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                        />

                        <button
                          type="button"
                          onClick={() => handleRemoveVariation(index)}
                          className="rounded-xl border border-[#F4CCD8] bg-[#FFF6F9] px-4 py-3 font-semibold text-[#D85E83] hover:bg-[#FDECF3]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-2xl border border-[#E7EAF0] bg-[#FFF9FC] p-4">
                <div className="grid gap-3 md:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Color"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    className="rounded-xl border border-[#E7EAF0] px-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />

                  {requiresSize && (
                    <input
                      type="text"
                      placeholder="Size"
                      value={sizeInput}
                      onChange={(e) => setSizeInput(e.target.value)}
                      className="rounded-xl border border-[#E7EAF0] px-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                    />
                  )}

                  <input
                    type="number"
                    placeholder="Stock"
                    value={stockInput}
                    onChange={(e) => setStockInput(e.target.value)}
                    className="rounded-xl border border-[#E7EAF0] px-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddVariation}
                  className="mt-3 rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-semibold text-[#24324A] hover:bg-[#FDECF3]"
                >
                  Add Variation
                </button>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-4 rounded-full bg-[#7CC8F8] px-6 py-4 text-lg font-bold text-white transition-all hover:bg-[#67bced] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Update Product"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default EditProduct;