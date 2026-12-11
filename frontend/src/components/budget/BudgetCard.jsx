
import BudgetProgress from './BudgetProgress';

const categoryIcons = {
  Food: '🍽️',
  Shopping: '🛍️',
  Transport: '🚗',
  Education: '📚',
  Bills: '🧾',
  Entertainment: '🎬',
  Health: '💊',
  Other: '📌',
};

function formatCurrency(amount) {
  return Number(amount || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });
}

function BudgetCard({ budget, onEdit, onDelete }) {
  const limit = Number(budget.limit) || 0;
  const spent = Number(budget.spent) || 0;

  const remaining = limit - spent;
  const percentage = limit > 0 ? (spent / limit) * 100 : 0;

  const isOverBudget = spent > limit;
  const isBudgetReached = spent >= limit && limit > 0;
  const isNearLimit = percentage >= 75 && percentage < 100;

  function handleEdit() {
    onEdit(budget);
  }

  function handleDelete() {
    onDelete(budget.id);
  }

  return (
    <article className="budget-card">
      <div className="budget-card-header">
        <div className="budget-category-icon">
          {categoryIcons[budget.category] || '📌'}
        </div>

        <div className="budget-card-actions">
          <button
            type="button"
            className="edit-budget-button"
            onClick={handleEdit}
            title="Edit budget"
            aria-label="Edit budget"
          >
            ✎
          </button>

          <button
            type="button"
            className="delete-budget-button"
            onClick={handleDelete}
            title="Delete budget"
            aria-label="Delete budget"
          >
            ×
          </button>
        </div>
      </div>

      <p className="budget-category-name">
        {budget.category || 'Other'}
      </p>

      <h3>{budget.title || 'Untitled Budget'}</h3>

      <div className="budget-amount-row">
        <div>
          <span>Amount Spent</span>
          <h2>{formatCurrency(spent)}</h2>
        </div>

        <div className="budget-limit">
          <span>Budget Limit</span>
          <strong>{formatCurrency(limit)}</strong>
        </div>
      </div>

      <BudgetProgress spent={spent} limit={limit} />

      <div className="budget-card-footer">
        <span>{isOverBudget ? 'Over Budget' : 'Remaining'}</span>

        <strong className={isOverBudget ? 'budget-over' : 'budget-remaining'}>
          {formatCurrency(Math.abs(remaining))}
        </strong>
      </div>

      {isOverBudget && (
        <div className="budget-warning">
          ⚠️ You have exceeded your budget limit.
        </div>
      )}

      {isBudgetReached && !isOverBudget && (
        <div className="budget-warning">
          ⚠️ You have reached your budget limit.
        </div>
      )}

      {isNearLimit && (
        <div className="budget-caution">
          ⚡ You are approaching your spending limit.
        </div>
      )}
    </article>
  );
}

export default BudgetCard;
