function CategoryBar() {
  const categories = [
    "Electronics",
    "Computers",
    "Mobile Phones",
    "Cameras",
    "Gaming",
    "Audio",
    "Wearables"
  ];

  return (
    <div className="category-bar">
      {categories.map((category, index) => (
        <a key={index} href="#" className="category-link">
          {category}
        </a>
      ))}
    </div>
  );
}

export default CategoryBar;
