function CategoryBar({ selectedCategory, setSelectedCategory }) {
  const categories = [
    "All",
    "Electronics",
    "Clothing",
    "Furniture",
    "Gaming",
    "Accessories",
    "Kitchen",
    "Appliances",
    "Home",
    "Office",
    "Garden",
    "Tools",
    "Jewelry",
    "Fruits",
    "Audio"
  ];

  return (
    <div className="category-bar">
      {categories.map((category, index) => (
        <button
          key={index}
          type="button"
          className={`category-link ${selectedCategory === category ? "active" : ""}`}
          onClick={() => setSelectedCategory(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}

export default CategoryBar;