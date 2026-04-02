import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCompare } from "../hooks/useCompare";
import { useCart } from "../contexts/CartContext";
import PriceDisplay from "../components/PriceDisplay";

function ComparePage() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { compareItems, removeFromCompare, clearCompare, maxCompareItems } = useCompare();
  const compareLockedCategory = compareItems[0]?.category || null;
  const compareSlotsLeft = Math.max(0, maxCompareItems - compareItems.length);

  const getStockCount = (product) => {
    if (Array.isArray(product.variations) && product.variations.length > 0) {
      return product.variations.reduce(
        (sum, variation) => sum + Number(variation.stock || 0),
        0
      );
    }

    if (
      Array.isArray(product.variations?.colors) &&
      product.variations.colors.length > 0
    ) {
      return product.variations.colors.reduce(
        (sum, variation) => sum + Number(variation.stock || 0),
        0
      );
    }

    return typeof product.stock === "number" ? product.stock : Number(product.stock || 0);
  };

  const getDisplayColor = (product) => {
    if (product.color) return product.color;

    if (Array.isArray(product.variations) && product.variations.length > 0) {
      const colors = product.variations
        .map((variation) => variation.color)
        .filter(Boolean);
      return colors.length > 0 ? colors.join(", ") : "N/A";
    }

    if (
      Array.isArray(product.variations?.colors) &&
      product.variations.colors.length > 0
    ) {
      const colors = product.variations.colors
        .map((variation) => variation.color)
        .filter(Boolean);
      return colors.length > 0 ? colors.join(", ") : "N/A";
    }

    return "N/A";
  };

  const rows = [
    {
      label: "Image",
      render: (product) => (
        <div className="flex items-center justify-center">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.title}
              className="h-36 w-36 object-contain"
            />
          ) : (
            <div className="text-sm font-semibold text-[#A3B3C3]">No image available</div>
          )}
        </div>
      ),
    },
    {
      label: "Product Name",
      render: (product) => (
        <span className="font-bold text-[#24324A]">{product.title || "N/A"}</span>
      ),
    },
    {
      label: "Price",
      render: (product) => (
        <PriceDisplay
          price={product.price}
          previousPrice={product.previousPrice}
          currentClassName="font-extrabold text-[#24324A]"
        />
      ),
    },
    {
      label: "Brand",
      render: (product) => product.brand || "N/A",
    },
    {
      label: "Category",
      render: (product) => product.category || "N/A",
    },
    {
      label: "Color",
      render: (product) => getDisplayColor(product),
    },
    {
      label: "Stock",
      render: (product) => {
        const stockCount = getStockCount(product);
        return stockCount > 0 ? `${stockCount} available` : "Out of stock";
      },
    },
    {
      label: "Description",
      render: (product) => product.description || "No description available.",
    },
    {
      label: "Actions",
      render: (product) => (
        <div className="flex flex-col gap-3">
          <button
            onClick={() => addToCart(product, 1)}
            className="rounded-full bg-[#7CC8F8] px-4 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
          >
            Add to Cart
          </button>

          <button
            onClick={() => navigate(`/product/${product.id}`)}
            className="rounded-full border border-[#E7ECF3] bg-white px-4 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
          >
            View Product
          </button>

          <button
            onClick={() => removeFromCompare(product.id)}
            className="rounded-full border border-[#F1D7E0] bg-[#FFF6F9] px-4 py-3 font-bold text-[#D85E83] transition-all hover:bg-[#FDECF3]"
          >
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="m-0 text-4xl font-extrabold tracking-tight text-[#24324A]">
                Compare Products
              </h1>
              <p className="mt-2 text-[#6F829A]">
                Compare product details side by side before deciding.
              </p>
              <p className="mt-2 text-sm font-semibold text-[#5F728B]">
                {compareItems.length === 0
                  ? "You can compare up to 2 products from the same category."
                  : `Current compare category: ${compareLockedCategory || "N/A"} • ${compareSlotsLeft} slot${compareSlotsLeft === 1 ? "" : "s"} left`}
              </p>
            </div>

            {compareItems.length > 0 && (
              <button
                onClick={clearCompare}
                className="rounded-full border border-[#F1D7E0] bg-white px-5 py-3 font-bold text-[#D85E83] transition-all hover:bg-[#FFF2F6]"
              >
                Clear Compare
              </button>
            )}
          </div>

          {compareItems.length === 0 ? (
            <div className="rounded-[28px] border border-white/70 bg-white/90 py-16 text-center shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-2 text-xl font-bold text-[#24324A]">
                No products selected
              </h2>
              <p className="mb-6 text-[#6F829A]">
                Add products to compare from the home page or search results.
              </p>
              <Link
                to="/"
                className="inline-block rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[28px] border border-white/70 bg-white/90 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div
                className="grid min-w-[900px]"
                style={{
                  gridTemplateColumns: `220px repeat(${compareItems.length}, minmax(240px, 1fr))`,
                }}
              >
                {rows.map((row) => (
                  <div key={row.label} className="contents">
                    <div className="border-b border-r border-[#F1E7EC] bg-[#FFF9FC] p-5 font-bold text-[#24324A]">
                      {row.label}
                    </div>

                    {compareItems.map((product) => (
                      <div
                        key={`${row.label}-${product.id}`}
                        className="border-b border-[#F1E7EC] p-5 text-sm leading-6 text-[#5F728B]"
                      >
                        {row.render(product)}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default ComparePage;