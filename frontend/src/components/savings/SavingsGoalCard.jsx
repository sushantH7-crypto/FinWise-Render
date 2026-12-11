
function SavingsGoalCard({ goal, onEdit, onDelete, currency }) {
  const target = Number(goal.targetAmount) || 0;
  const saved = Number(goal.savedAmount) || 0;

  const percentage = target > 0 ? (saved / target) * 100 : 0;
  const progress = Math.min(Math.max(percentage, 0), 100);
  const remaining = Math.max(target - saved, 0);
  const completed = target > 0 && saved >= target;

  return (
    <article className="savings-goal-card">
      <div className="savings-card-header">
        <div className="savings-goal-icon">
          {goal.icon || '🎯'}
        </div>

        <div className="savings-card-actions">
          <button
            type="button"
            className="edit-savings-button"
            onClick={() => onEdit(goal)}
            title="Edit goal"
            aria-label="Edit savings goal"
          >
            ✎
          </button>

          <button
            type="button"
            className="delete-savings-button"
            onClick={() => onDelete(goal.id)}
            title="Delete goal"
            aria-label="Delete savings goal"
          >
            ×
          </button>
        </div>
      </div>

      <h3>{goal.title}</h3>

      <p className="savings-goal-description">
        {goal.description || 'Keep saving towards your goal!'}
      </p>

      <div className="savings-amount-details">
        <div>
          <span>Saved Amount</span>
          <strong>{currency(saved)}</strong>
        </div>

        <div>
          <span>Target Amount</span>
          <strong>{currency(target)}</strong>
        </div>
      </div>

      <div className="savings-progress-info">
        <span>Progress</span>
        <strong>{percentage.toFixed(1)}%</strong>
      </div>

      <div
        className="savings-progress-track"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-label={`${goal.title} savings progress`}
      >
        <div
          className="savings-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="savings-card-footer">
        {completed ? (
          <strong className="savings-completed">
            ✓ Goal completed!
          </strong>
        ) : (
          <>
            <span>Amount remaining</span>
            <strong>{currency(remaining)}</strong>
          </>
        )}
      </div>
    </article>
  );
}

export default SavingsGoalCard;
