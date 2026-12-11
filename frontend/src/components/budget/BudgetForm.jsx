
import { useEffect, useState } from 'react';

// Available budget categories
const categories = [
  'Food',
  'Shopping',
  'Transport',
  'Education',
  'Bills',
  'Entertainment',
  'Health',
  'Other',
];

// Get current month in YYYY-MM format
function getCurrentMonth() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');

  return `${year}-${month}`;
}

// Initial form values
function getEmptyForm() {
  return {
    title: '',
    category: 'Food',
    limit: '',
    spent: '0',
    month: getCurrentMonth(),
  };
}

function BudgetForm({ initialBudget, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(getEmptyForm);
  const [error, setError] = useState('');

  // Load existing budget when editing
  useEffect(() => {
    if (initialBudget) {
      setFormData({
        title: initialBudget.title || '',
        category: initialBudget.category || 'Food',
        limit: String(initialBudget.limit ?? ''),
        spent: String(initialBudget.spent ?? 0),
        month: initialBudget.month || getCurrentMonth(),
      });
    } else {
      setFormData(getEmptyForm());
    }

    setError('');
  }, [initialBudget]);

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
  }

  // Validate and submit form
  function handleSubmit(event) {
    event.preventDefault();

    const title = formData.title.trim();
    const limit = Number(formData.limit);
    const spent = Number(formData.spent);

    if (!title) {
      setError('Please enter a budget name.');
      return;
    }

    if (!Number.isFinite(limit) || limit <= 0) {
      setError('Budget limit must be greater than zero.');
      return;
    }

    if (!Number.isFinite(spent) || spent < 0) {
      setError('Please enter a valid amount spent.');
      return;
    }

    if (!formData.month) {
      setError('Please select a budget month.');
      return;
    }

    // Send validated data to BudgetPlanner
    onSubmit({
      title,
      category: formData.category,
      limit,
      spent,
      month: formData.month,
    });
  }

  return (
    <form
      className="budget-form"
      onSubmit={handleSubmit}
    >

      {/* Form Heading */}
      <div className="form-heading">
        <div>
          <p className="welcome-label">
            FINWISE BUDGET MANAGEMENT
          </p>

          <h2>
            {initialBudget ? 'Edit Budget' : 'Create New Budget'}
          </h2>

          <p>
            Set a spending limit for your monthly expenses.
          </p>
        </div>

        <button
          type="button"
          className="close-form"
          onClick={onCancel}
          aria-label="Close budget form"
        >
          ×
        </button>
      </div>

      {/* Form Fields */}
      <div className="budget-form-grid">

        {/* Budget Name */}
        <div className="form-field">
          <label htmlFor="budget-title">
            Budget Name
          </label>

          <input
            id="budget-title"
            type="text"
            name="title"
            placeholder="Example: Monthly Food Budget"
            value={formData.title}
            onChange={handleChange}
            maxLength={60}
            required
          />
        </div>

        {/* Category */}
        <div className="form-field">
          <label htmlFor="budget-category">
            Category
          </label>

          <select
            id="budget-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Budget Limit */}
        <div className="form-field">
          <label htmlFor="budget-limit">
            Budget Limit (₹)
          </label>

          <input
            id="budget-limit"
            type="number"
            name="limit"
            min="0.01"
            step="0.01"
            placeholder="Enter budget limit"
            value={formData.limit}
            onChange={handleChange}
            required
          />
        </div>

        {/* Amount Spent */}
        <div className="form-field">
          <label htmlFor="budget-spent">
            Amount Spent (₹)
          </label>

          <input
            id="budget-spent"
            type="number"
            name="spent"
            min="0"
            step="0.01"
            placeholder="Enter amount spent"
            value={formData.spent}
            onChange={handleChange}
            required
          />
        </div>

        {/* Budget Month */}
        <div className="form-field full-width">
          <label htmlFor="budget-month">
            Budget Month
          </label>

          <input
            id="budget-month"
            type="month"
            name="month"
            value={formData.month}
            onChange={handleChange}
            required
          />
        </div>

      </div>

      {/* Validation Error */}
      {error && (
        <div className="budget-form-error" role="alert">
          ⚠️ {error}
        </div>
      )}

      {/* Form Buttons */}
      <div className="form-actions">

        <button
          type="button"
          className="cancel-button"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="primary-button"
        >
          {initialBudget ? 'Save Changes' : 'Create Budget'}
        </button>

      </div>

    </form>
  );
}

export default BudgetForm;
