
function CategoryBar({ selectedCategory, setSelectedCategory }) {
  const categories = [
    "Electronics",
    "Computers",
    "Mobile Phones",
    "Cameras",
    "Gaming",
    "Audio",
    "Clothing"
  ];

  return (
    <div className="flex justify-start px-8 py-3 bg-white border-b border-gray-200 w-full overflow-x-auto gap-8">
      {categories.map((category, index) => (
        <button
          key={index}
          type="button"
          className={`bg-transparent border-none text-[15px] font-medium transition-colors cursor-pointer whitespace-nowrap outline-none ${selectedCategory === category
              ? "text-blue-600 font-bold"
              : "text-gray-800 hover:text-blue-600"
            }`}
          onClick={() => setSelectedCategory(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}

export default CategoryBar;