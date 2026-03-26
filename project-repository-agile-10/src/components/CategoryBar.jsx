function CategoryBar({ selectedCategory, setSelectedCategory }) {
  const categories = [
    "All",
    "Electronics",
    "Computers & Accessories",
    "Clothing & Apparel",
    "Shoes & Footwear",
    "Home & Kitchen",
    "Sports & Outdoors",
  ];

  return (
    <div className="w-full border-y border-white/60 bg-[rgba(255,255,255,0.75)] px-4 py-5 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-4">
        {categories.map((category) => {
          const isActive = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-6 py-3 text-sm font-bold transition-all ${
                isActive
                  ? "bg-[#24324A] text-white shadow-[0_10px_24px_rgba(36,50,74,0.18)]"
                  : "border border-white/70 bg-white text-[#5F728B] shadow-[0_10px_24px_rgba(36,50,74,0.05)] hover:bg-[#FDECF3]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryBar;