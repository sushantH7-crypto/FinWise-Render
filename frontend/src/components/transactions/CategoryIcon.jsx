
const categoryIcons = {
  Food: '🍽️',
  Shopping: '🛍️',
  Transport: '🚗',
  Education: '📚',
  Bills: '🧾',
  Entertainment: '🎬',
  Health: '💊',
  Salary: '💰',
  Allowance: '💵',
  Other: '📌',
};

function CategoryIcon({ category }) {
  return (
    <span className="category-icon">
      {categoryIcons[category] || '📌'}
    </span>
  );
}

export default CategoryIcon;
