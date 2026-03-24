function CategoryBar({ selectedCategory, setSelectedCategory }) {
  const categories = [
    "All",
    "Electronics",
    "Computers",
    "Mobile Phones",
    "Cameras",
    "Gaming",
    "Audio",
    "Clothing",
  ];

  return (
    <div className="w-full border-b border-white/60 bg-transparent px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1280px] gap-3 overflow-x-auto">
        {categories.map((category, index) => (
          <button
            key={index}
            type="button"
            className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
              selectedCategory === category
                ? "bg-[#24324A] text-white shadow-[0_10px_24px_rgba(36,50,74,0.18)]"
                : "bg-white text-[#5F728B] border border-white/70 hover:bg-[#FDECF3] hover:text-[#24324A]"
            }`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
}

export default CategoryBar;