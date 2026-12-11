function BudgetProgress({ spent, limit }) {
  const percentage =
    Number(limit) > 0
      ? (Number(spent) / Number(limit)) * 100
      : 0;

  const progress = Math.min(percentage, 100);

  let progressClass = 'normal';

  if (percentage >= 100) {
    progressClass = 'danger';
  } else if (percentage >= 75) {
    progressClass = 'warning';
  }

  return (
    <div className="budget-progress-container">
      <div className="budget-progress-info">
        <span>Budget usage</span>
        <strong>{percentage.toFixed(1)}%</strong>
      </div>

      <div
        className="budget-progress"
        role="progressbar"
        aria-valuenow={Math.min(percentage, 100)}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className={`budget-progress-fill ${progressClass}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default BudgetProgress;