export default function MenuSection({
  foods,
  categories,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  addToCart
}) {
  return (
    <section className="menu-section">
      <h2>Menu</h2>
      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search biryani, paneer, wraps..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="category-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              className={selectedCategory === cat • 'pill active' : 'pill'}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="food-grid">
        {foods.map((food) => (
          <div key={food._id} className="food-card">
            <img src={food.image} alt={food.name} />
            <div className="food-info">
              <span className="badge">{food.category}</span>
              <h3>{food.name}</h3>
              <p>{food.description}</p>
              <div className="food-footer">
                <strong>â‚¹{food.price}</strong>
                <button onClick={() => addToCart(food)}>Add +</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

