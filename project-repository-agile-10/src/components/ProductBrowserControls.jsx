function ProductBrowserControls({
  sortOption,
  setSortOption,
  showFilters,
  setShowFilters,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  selectedColor,
  setSelectedColor,
  selectedCategory,
  setSelectedCategory,
  minRating,
  setMinRating,
  inStockOnly,
  setInStockOnly,
}) {
  const categoryOptions = [
    "All",
    "Electronics",
    "Computers & Accessories",
    "Phones & Tablets",,
    "Shoes & Footwear",
    "Accessories",
    "Beauty & Personal Care",
    "Home & Kitchen",
    "Furniture",
    "Sports & Outdoors",
    "Toys & Games",
    "Books",
    "Automotive",
    "Office Supplies",
    "Jewelry & Watches",
    "Pet Supplies",
    "Health & Wellness",
    "Tools & Hardware",
    "Video Games",
    "Other"
  ];

  const colorOptions = [
    "All",
    "Black",
    "White",
    "Blue",
    "Red",
    "Green",
    "Pink",
    "Yellow",
    "Gray",
    "Brown",
    "Purple",
    "Orange",
  ];

  return (
    <div className="mb-8 rounded-[28px] border border-white/70 bg-white/90 p-5 shadow-[0_14px_35px_rgba(36,50,74,0.06)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[#6F829A]">Sort By:</span>

          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="rounded-full border border-[#E7EAF0] bg-white px-5 py-3 font-semibold text-[#24324A] focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
          >
            <option value="relevance">Relevance</option>
            <option value="priceAsc">Price: Low to High</option>
            <option value="priceDesc">Price: High to Low</option>
            <option value="ratingDesc">Highest Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="rounded-full border border-[#E7ECF3] bg-[#F8FBFF] px-5 py-3 font-semibold text-[#24324A] transition-all hover:bg-[#DFF4FF]"
          >
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>

          <button
            type="button"
            onClick={() => setInStockOnly((prev) => !prev)}
            className={`rounded-full px-5 py-3 font-semibold transition-all ${
              inStockOnly
                ? "bg-[#24324A] text-white"
                : "border border-[#E7ECF3] bg-white text-[#24324A] hover:bg-[#FDECF3]"
            }`}
          >
            {inStockOnly ? "Availability: In Stock" : "Availability"}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mt-5 grid gap-5 rounded-[24px] bg-[#FFF9FC] p-5 md:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6F829A]">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-2xl border border-[#E7EAF0] bg-white px-4 py-3 text-[#24324A] focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            >
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6F829A]">
              Color
            </label>
            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="w-full rounded-2xl border border-[#E7EAF0] bg-white px-4 py-3 text-[#24324A] focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            >
              {colorOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6F829A]">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full rounded-2xl border border-[#E7EAF0] bg-white px-4 py-3 text-[#24324A] focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            >
              <option value={0}>All Ratings</option>
              <option value={4}>4★ & up</option>
              <option value={3}>3★ & up</option>
              <option value={2}>2★ & up</option>
              <option value={1}>1★ & up</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-[#6F829A]">
              Price Range
            </label>

            <div className="rounded-2xl border border-[#E7EAF0] bg-white p-4">
              <div className="mb-3 flex justify-between text-sm font-semibold text-[#24324A]">
                <span>${minPrice}</span>
                <span>${maxPrice}</span>
              </div>

              <input
                type="range"
                min="0"
                max="1000"
                step="10"
                value={minPrice}
                onChange={(e) =>
                  setMinPrice(Math.min(Number(e.target.value), maxPrice - 10))
                }
                className="mb-3 w-full"
              />

              <input
                type="range"
                min="0"
                max="1000"
                step="10"
                value={maxPrice}
                onChange={(e) =>
                  setMaxPrice(Math.max(Number(e.target.value), minPrice + 10))
                }
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductBrowserControls;