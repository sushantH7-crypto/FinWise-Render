
import { useEffect, useState } from 'react';
import { getCurrency } from '../../utils/currency';

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function TransactionForm({ onSubmit, onCancel, initialData }) {
  const [currency, setCurrency] = useState(getCurrency());

  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'Expense',
    category: 'Food',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });

  useEffect(() => {
    const updateCurrency = () => setCurrency(getCurrency());

    window.addEventListener('focus', updateCurrency);
    window.addEventListener('storage', updateCurrency);

    return () => {
      window.removeEventListener('focus', updateCurrency);
      window.removeEventListener('storage', updateCurrency);
    };
  }, []);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        amount: initialData.amount ?? '',
        type: initialData.type || 'Expense',
        category: initialData.category || 'Food',
        date: initialData.date || new Date().toISOString().slice(0, 10),
        note: initialData.note || '',
      });
    } else {
      setForm({
        title: '',
        amount: '',
        type: 'Expense',
        category: 'Food',
        date: new Date().toISOString().slice(0, 10),
        note: '',
      });
    }
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const amount = Number(form.amount);

    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    onSubmit({
      ...form,
      title: form.title.trim(),
      amount,
    });
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <h2>{initialData ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <p>Enter the details of your transaction.</p>
        </div>

        <button type="button" className="close-form" onClick={onCancel}>
          ×
        </button>
      </div>

      <div className="transaction-type-select">
        <label className={form.type === 'Income' ? 'selected-income' : ''}>
          <input
            type="radio"
            name="type"
            value="Income"
            checked={form.type === 'Income'}
            onChange={handleChange}
          />
          Income
        </label>

        <label className={form.type === 'Expense' ? 'selected-expense' : ''}>
          <input
            type="radio"
            name="type"
            value="Expense"
            checked={form.type === 'Expense'}
            onChange={handleChange}
          />
          Expense
        </label>
      </div>

      <div className="transaction-form-grid">
        <div className="form-field">
          <label htmlFor="transaction-title">Transaction Name</label>
          <input
            id="transaction-title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Monthly allowance"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="transaction-amount">
            Amount ({CURRENCY_SYMBOLS[currency] || '₹'})
          </label>
          <input
            id="transaction-amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={handleChange}
            placeholder="Enter amount"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="transaction-category">Category</label>
          <select
            id="transaction-category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            {[
              'Food',
              'Shopping',
              'Transport',
              'Education',
              'Bills',
              'Entertainment',
              'Health',
              'Salary',
              'Allowance',
              'Other',
            ].map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="transaction-date">Date</label>
          <input
            id="transaction-date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-field full-width">
          <label htmlFor="transaction-note">Note (Optional)</label>
          <textarea
            id="transaction-note"
            name="note"
            value={form.note}
            onChange={handleChange}
            placeholder="Add a short note..."
            rows="3"
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="cancel-button" onClick={onCancel}>
          Cancel
        </button>

        <button type="submit" className="primary-button">
          {initialData ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
}

export default TransactionForm;
