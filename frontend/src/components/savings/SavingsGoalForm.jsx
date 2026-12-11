
import { useEffect, useState } from 'react';
import { getCurrency } from '../../utils/currency';

const icons = ['🎯', '✈️', '🏠', '🚗', '💻', '🎓', '📱', '💰'];

const currencySymbols = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function getEmptyForm() {
  return {
    title: '',
    description: '',
    targetAmount: '',
    savedAmount: '',
    deadline: '',
    icon: '🎯',
  };
}

function SavingsGoalForm({ initialGoal, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(getEmptyForm);
  const [error, setError] = useState('');
  const [currency, setCurrency] = useState(getCurrency);

  useEffect(() => {
    function updateCurrency() {
      setCurrency(getCurrency());
    }

    updateCurrency();

    window.addEventListener('focus', updateCurrency);

    return () => {
      window.removeEventListener('focus', updateCurrency);
    };
  }, []);

  useEffect(() => {
    if (initialGoal) {
      setFormData({
        title: initialGoal.title || '',
        description: initialGoal.description || '',
        targetAmount: initialGoal.targetAmount ?? '',
        savedAmount: initialGoal.savedAmount ?? '',
        deadline: initialGoal.deadline || '',
        icon: initialGoal.icon || '🎯',
      });
    } else {
      setFormData(getEmptyForm());
    }

    setError('');
  }, [initialGoal]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const target = Number(formData.targetAmount);
    const saved = Number(formData.savedAmount || 0);

    if (!formData.title.trim()) {
      setError('Please enter a goal name.');
      return;
    }

    if (!Number.isFinite(target) || target <= 0) {
      setError('Target amount must be greater than zero.');
      return;
    }

    if (!Number.isFinite(saved) || saved < 0) {
      setError('Saved amount cannot be negative.');
      return;
    }

    if (saved > target) {
      setError('Saved amount cannot exceed the target amount.');
      return;
    }

    onSubmit({
      ...formData,
      title: formData.title.trim(),
      targetAmount: target,
      savedAmount: saved,
    });
  }

  const currencySymbol = currencySymbols[currency] || '₹';

  return (
    <div className="savings-form-overlay">
      <form className="savings-form" onSubmit={handleSubmit}>
        <div className="form-heading">
          <div>
            <h2>
              {initialGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
            </h2>
            <p>Set a target and track your savings progress.</p>
          </div>

          <button
            type="button"
            className="close-form"
            onClick={onCancel}
            aria-label="Close form"
          >
            ×
          </button>
        </div>

        {error && (
          <div className="savings-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="savings-form-grid">
          <div className="form-field">
            <label htmlFor="goal-title">Goal Name *</label>
            <input
              id="goal-title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Buy a Laptop"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="goal-icon">Choose Icon</label>
            <select
              id="goal-icon"
              name="icon"
              value={formData.icon}
              onChange={handleChange}
            >
              {icons.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="goal-target">
              Target Amount ({currencySymbol}) *
            </label>
            <input
              id="goal-target"
              name="targetAmount"
              type="number"
              min="1"
              step="0.01"
              value={formData.targetAmount}
              onChange={handleChange}
              placeholder="50000"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="goal-saved">
              Already Saved ({currencySymbol})
            </label>
            <input
              id="goal-saved"
              name="savedAmount"
              type="number"
              min="0"
              step="0.01"
              value={formData.savedAmount}
              onChange={handleChange}
              placeholder="10000"
            />
          </div>

          <div className="form-field">
            <label htmlFor="goal-deadline">Target Date</label>
            <input
              id="goal-deadline"
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={handleChange}
            />
          </div>

          <div className="form-field full-width">
            <label htmlFor="goal-description">Description</label>
            <textarea
              id="goal-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Write a short description about your goal..."
              rows="3"
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button type="submit" className="primary-button">
            {initialGoal ? 'Update Goal' : 'Create Goal'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SavingsGoalForm;
