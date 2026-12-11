
import { useEffect, useState } from 'react';

import SavingsGoalCard from '../components/savings/SavingsGoalCard';
import SavingsGoalForm from '../components/savings/SavingsGoalForm';

import {
  getCurrency,
  getExchangeRates,
  formatCurrency,
} from '../utils/currency';

import '../styles/savings.css';

const STORAGE_KEY = 'finwise-savings-goals';

function getSavedGoals() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function SavingsGoals() {
  const [goals, setGoals] = useState(getSavedGoals);
  const [currencyCode, setCurrencyCode] = useState(getCurrency);
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });

  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  useEffect(() => {
    let active = true;

    async function updateCurrency() {
      const selectedCurrency = getCurrency();

      if (active) {
        setCurrencyCode(selectedCurrency);
      }

      const rates =
        selectedCurrency === 'INR'
          ? { INR: 1 }
          : await getExchangeRates();

      if (active) {
        setExchangeRates(rates);
      }
    }

    updateCurrency();

    window.addEventListener('focus', updateCurrency);

    return () => {
      active = false;
      window.removeEventListener('focus', updateCurrency);
    };
  }, []);

  function currency(amount) {
    return formatCurrency(amount, currencyCode, exchangeRates);
  }

  function saveGoals(updatedGoals) {
    setGoals(updatedGoals);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedGoals)
    );
  }

  function openAddForm() {
    setEditingGoal(null);
    setShowForm(true);
  }

  function openEditForm(goal) {
    setEditingGoal(goal);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingGoal(null);
  }

  function handleSubmit(formData) {
    if (editingGoal) {
      const updatedGoals = goals.map((goal) =>
        goal.id === editingGoal.id
          ? { ...goal, ...formData }
          : goal
      );

      saveGoals(updatedGoals);
    } else {
      const newGoal = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ...formData,
      };

      saveGoals([...goals, newGoal]);
    }

    closeForm();
  }

  function handleDelete(goalId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this savings goal?'
    );

    if (!confirmed) return;

    saveGoals(goals.filter((goal) => goal.id !== goalId));
  }

  const totalTarget = goals.reduce(
    (total, goal) => total + Number(goal.targetAmount || 0),
    0
  );

  const totalSaved = goals.reduce(
    (total, goal) => total + Number(goal.savedAmount || 0),
    0
  );

  const totalRemaining = Math.max(totalTarget - totalSaved, 0);

  const overallProgress =
    totalTarget > 0
      ? Math.min((totalSaved / totalTarget) * 100, 100)
      : 0;

  // Donut chart values
  const savedPercentage = overallProgress;
  const remainingPercentage = 100 - savedPercentage;

  const donutBackground = `conic-gradient(
    #087f5b 0% ${savedPercentage}%,
    #dcefe6 ${savedPercentage}% 100%
  )`;

  // Individual goal progress
  function getGoalProgress(goal) {
    const target = Number(goal.targetAmount || 0);
    const saved = Number(goal.savedAmount || 0);

    if (target <= 0) return 0;

    return Math.min((saved / target) * 100, 100);
  }

  return (
    <div className="savings-page">

      {/* PAGE HEADER */}
      <div className="savings-page-header">
        <div>
          <span className="savings-eyebrow">
            FINANCIAL PLANNING
          </span>

          <h1>Savings Goals</h1>

          <p>Plan your future, one saving at a time.</p>

          {currencyCode !== 'INR' && (
            <small>Amounts converted from INR</small>
          )}
        </div>

        <button
          type="button"
          className="add-savings-button"
          onClick={openAddForm}
        >
          + Add New Goal
        </button>
      </div>

      {/* SAVINGS SUMMARY */}
      <div className="savings-summary-grid">

        <div className="savings-summary-card">
          <span>Total Goals</span>
          <h2>{goals.length}</h2>
          <p>Your active savings goals</p>
        </div>

        <div className="savings-summary-card">
          <span>Total Target</span>
          <h2>{currency(totalTarget)}</h2>
          <p>Your combined savings target</p>
        </div>

        <div className="savings-summary-card">
          <span>Total Saved</span>
          <h2>{currency(totalSaved)}</h2>
          <p>Money saved so far</p>
        </div>

        <div className="savings-summary-card">
          <span>Remaining</span>
          <h2>{currency(totalRemaining)}</h2>
          <p>Amount left to reach your goals</p>
        </div>

      </div>

      {/* OVERALL PROGRESS */}
      <section className="overall-savings-section">

        <div className="overall-savings-heading">
          <div>
            <h2>Overall Savings Progress</h2>
            <p>Your progress across all savings goals</p>
          </div>

          <strong>{overallProgress.toFixed(1)}%</strong>
        </div>

        <div className="overall-progress-track">
          <div
            className="overall-progress-fill"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

      </section>

      {/* SAVINGS VISUAL ANALYTICS */}
      <section className="savings-visuals-grid">

        {/* DONUT CHART */}
        <div className="savings-visual-card">

          <div className="savings-visual-heading">
            <div>
              <h2>Savings Breakdown</h2>
              <p>Saved amount versus remaining target</p>
            </div>

            <span className="savings-visual-icon">📊</span>
          </div>

          <div className="savings-donut-layout">

            <div
              className="savings-donut-chart"
              style={{ background: donutBackground }}
              role="img"
              aria-label={`${savedPercentage.toFixed(1)} percent saved and ${remainingPercentage.toFixed(1)} percent remaining`}
            >
              <div className="savings-donut-center">
                <strong>{savedPercentage.toFixed(1)}%</strong>
                <span>Saved</span>
              </div>
            </div>

            <div className="savings-donut-details">

              <div className="savings-chart-legend">
                <span className="legend-dot saved-dot" />
                <div>
                  <small>Amount Saved</small>
                  <strong>{currency(totalSaved)}</strong>
                </div>
              </div>

              <div className="savings-chart-legend">
                <span className="legend-dot remaining-dot" />
                <div>
                  <small>Amount Remaining</small>
                  <strong>{currency(totalRemaining)}</strong>
                </div>
              </div>

              <div className="savings-chart-total">
                <small>Total Target</small>
                <strong>{currency(totalTarget)}</strong>
              </div>

            </div>

          </div>

        </div>

        {/* GOAL COMPARISON GRAPH */}
        <div className="savings-visual-card">

          <div className="savings-visual-heading">
            <div>
              <h2>Goal Progress Analysis</h2>
              <p>Progress of your individual goals</p>
            </div>

            <span className="savings-visual-icon">📈</span>
          </div>

          {goals.length > 0 ? (

            <div className="savings-goal-chart-list">

              {goals.map((goal) => {
                const progress = getGoalProgress(goal);

                return (
                  <div
                    className="savings-goal-chart-item"
                    key={goal.id}
                  >

                    <div className="savings-goal-chart-info">
                      <strong>
                        {goal.name || goal.title || 'Savings Goal'}
                      </strong>

                      <span>{progress.toFixed(1)}%</span>
                    </div>

                    <div className="savings-goal-chart-track">
                      <div
                        className="savings-goal-chart-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="savings-goal-chart-amount">
                      <span>
                        Saved: {currency(Number(goal.savedAmount || 0))}
                      </span>

                      <span>
                        Target: {currency(Number(goal.targetAmount || 0))}
                      </span>
                    </div>

                  </div>
                );
              })}

            </div>

          ) : (

            <div className="savings-chart-empty">
              <span>🎯</span>
              <p>Add a savings goal to see your progress graph.</p>
            </div>

          )}

        </div>

      </section>

      {/* SAVINGS MOTIVATION BANNER */}
      <section className="savings-motivation-banner">

        <div className="savings-motivation-icon">
          🌱
        </div>

        <div>
          <h3>Small Savings, Big Dreams!</h3>
          <p>
            Every amount you save today brings you closer to your
            financial goals. Keep going!
          </p>
        </div>

      </section>

      {/* GOALS HEADING */}
      <div className="savings-list-heading">

        <div>
          <h2>Your Goals</h2>
          <p>Manage and track your financial targets.</p>
        </div>

        <span>{goals.length} goals</span>

      </div>

      {/* GOAL CARDS */}
      {goals.length > 0 ? (

        <div className="savings-goals-grid">

          {goals.map((goal) => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              currency={currency}
              onEdit={openEditForm}
              onDelete={handleDelete}
            />
          ))}

        </div>

      ) : (

        <div className="savings-empty-state">

          <div className="empty-state-icon">🎯</div>

          <h3>No savings goals yet</h3>

          <p>
            Create your first savings goal and start planning
            for your future.
          </p>

          <button
            type="button"
            className="add-savings-button"
            onClick={openAddForm}
          >
            + Create Your First Goal
          </button>

        </div>

      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <SavingsGoalForm
          key={editingGoal?.id || 'new-goal'}
          initialGoal={editingGoal}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

    </div>
  );
}

export default SavingsGoals;
