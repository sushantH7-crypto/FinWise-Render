
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BudgetCard from '../components/budget/BudgetCard';
import BudgetForm from '../components/budget/BudgetForm';

import {
  formatCurrency,
  getCurrency,
  getExchangeRates,
} from '../utils/currency';

import {
  calculateTotalIncome,
  calculateTotalExpenses,
} from '../utils/calculation';

const BUDGET_STORAGE_KEY = 'finwise-budgets';

function loadBudgets() {
  try {
    const saved = JSON.parse(localStorage.getItem(BUDGET_STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function BudgetPlanner() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [currency, setCurrency] = useState(getCurrency());
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });
  const [userName, setUserName] = useState('User');
  const [searchTerm, setSearchTerm] = useState('');
  const [budgets, setBudgets] = useState(loadBudgets);
  const [budgetForm, setBudgetForm] = useState(null);

  useEffect(() => {
    localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgets));
  }, [budgets]);

  function saveBudget(values) {
    const existingId = budgetForm.id;
    const budget = { ...values, id: existingId ?? crypto.randomUUID() };
    setBudgets((previous) =>
      existingId
        ? previous.map((item) => item.id === existingId ? budget : item)
        : [...previous, budget]
    );
    setBudgetForm(null);
  }

  function deleteBudget(id) {
    if (window.confirm('Delete this budget?')) {
      setBudgets((previous) => previous.filter((budget) => budget.id !== id));
      setBudgetForm((current) => current?.id === id ? null : current);
    }
  }

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem('finwise-transactions') || '[]'
        );

        const user = JSON.parse(
          localStorage.getItem('finwise-auth-user') || '{}'
        );

        const selectedCurrency = getCurrency();

        if (active) {
          setTransactions(Array.isArray(saved) ? saved : []);
          setCurrency(selectedCurrency);
          setUserName(user.name || 'User');
        }

        if (selectedCurrency === 'INR') {
          if (active) setExchangeRates({ INR: 1 });
        } else {
          const rates = await getExchangeRates();

          if (active && rates) {
            setExchangeRates(rates);
          }
        }
      } catch (error) {
        console.error('Budget Planner loading error:', error);
      }
    };

    loadDashboard();

    window.addEventListener('focus', loadDashboard);
    window.addEventListener('storage', loadDashboard);

    return () => {
      active = false;
      window.removeEventListener('focus', loadDashboard);
      window.removeEventListener('storage', loadDashboard);
    };
  }, []);

  const income = calculateTotalIncome(transactions);
  const expenses = calculateTotalExpenses(transactions);
  const balance = income - expenses;
  const savings = Math.max(balance, 0);

  const currencyAmount = (amount) =>
    formatCurrency(Number(amount) || 0, currency, exchangeRates);

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return 'Date unavailable';
    }

    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Search transactions
  const filteredTransactions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return transactions;

    return transactions.filter((item) =>
      [
        item.title,
        item.description,
        item.category,
        item.amount,
        item.type,
        item.date,
      ].some((value) =>
        String(value ?? '').toLowerCase().includes(query)
      )
    );
  }, [transactions, searchTerm]);

  // Latest transactions
  const recentTransactions = useMemo(() => {
    return [...filteredTransactions]
      .sort(
        (a, b) =>
          new Date(b.date || 0) - new Date(a.date || 0)
      )
      .slice(0, 5);
  }, [filteredTransactions]);

  // Expense category totals
  const categories = useMemo(() => {
    const totals = {};

    transactions
      .filter(
        (item) => item.type?.toLowerCase() === 'expense'
      )
      .forEach((item) => {
        const category = item.category || 'Other';

        totals[category] =
          (totals[category] || 0) +
          (Number(item.amount) || 0);
      });

    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [transactions]);

  const panelHeadingStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
  };

  const transactionRowStyle = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: '16px',
    width: '100%',
    padding: '14px 4px',
    borderBottom: '1px solid var(--border)',
    boxSizing: 'border-box',
  };

  const transactionInfoStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '5px',
    minWidth: 0,
  };

  const transactionTitleStyle = {
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--text-primary)',
    overflowWrap: 'anywhere',
    margin: 0,
  };

  const transactionMetaStyle = {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    margin: 0,
    lineHeight: 1.5,
  };

  const transactionAmountStyle = {
    fontSize: '14px',
    fontWeight: 700,
    textAlign: 'right',
    whiteSpace: 'nowrap',
  };

  return (
    <>
      {/* Welcome Section */}
      <div className="welcome-section">
        <div>
          <p className="welcome-label">
            YOUR FINANCIAL OVERVIEW
          </p>

          <h1>Welcome, {userName}! 👋</h1>

          <p>
            Take control of your money and build better financial habits.
          </p>

          {currency !== 'INR' && (
            <small>Amounts converted from INR</small>
          )}
        </div>

        <button
          className="primary-button"
          type="button"
          onClick={() => navigate('/transactions')}
        >
          + Add Transaction
        </button>
      </div>

      {/* Search */}
      <div className="content-card dashboard-search">
        <form
          className="dashboard-search-form"
          onSubmit={(event) => event.preventDefault()}
        >
          <input
            type="search"
            placeholder="Search transactions by name, category, amount..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Search transactions"
          />

          <button type="submit" className="primary-button">
            Search
          </button>

          {searchTerm && (
            <button
              type="button"
              className="secondary-button"
              onClick={() => setSearchTerm('')}
            >
              Clear
            </button>
          )}
        </form>

        {searchTerm.trim() && (
          <p className="search-result-count">
            {filteredTransactions.length} matching transaction(s) found
          </p>
        )}
      </div>

      {/* Financial Summary */}
      <div className="summary-grid">
        <div className="summary-card balance-card">
          <div className="summary-top">
            <span>Total Balance</span>
            <span className="summary-icon">◈</span>
          </div>

          <h2>{currencyAmount(balance)}</h2>
          <p>Your available balance</p>

          <span className="card-note">
            {transactions.length
              ? 'Based on your transactions'
              : 'No financial data yet'}
          </span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Total Income</span>
            <span className="summary-icon income-icon">↗</span>
          </div>

          <h2>{currencyAmount(income)}</h2>
          <p>Money received</p>

          <span className="card-note">
            {income > 0 ? 'Income recorded' : 'No income recorded'}
          </span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Total Expenses</span>
            <span className="summary-icon expense-icon">↘</span>
          </div>

          <h2>{currencyAmount(expenses)}</h2>
          <p>Money spent</p>

          <span className="card-note">
            {expenses > 0 ? 'Expenses recorded' : 'No expenses recorded'}
          </span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Total Savings</span>
            <span className="summary-icon savings-icon">◎</span>
          </div>

          <h2>{currencyAmount(savings)}</h2>
          <p>Income remaining after expenses</p>

          <span className="card-note">
            Calculated from your transactions
          </span>
        </div>
      </div>

      {/* Spending and Recent Transactions */}
      <div className="dashboard-grid">

        {/* Spending Overview */}
        <div className="content-card spending-card">
          <div className="panel-heading">
            <div>
              <h3>Spending Overview</h3>
              <p>Your expenses by category</p>
            </div>
          </div>

          {categories.length > 0 ? (
            <div className="spending-category-list">
              {categories.map(([category, amount]) => (
                <div
                  className="spending-category"
                  key={category}
                >
                  <div
                    className="panel-heading"
                    style={panelHeadingStyle}
                  >
                    <strong>{category}</strong>
                    <span>{currencyAmount(amount)}</span>
                  </div>

                  <div className="category-progress">
                    <div
                      style={{
                        width: `${
                          expenses > 0
                            ? Math.min((amount / expenses) * 100, 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-chart">
              <div className="chart-symbol">▥</div>
              <h3>No spending data yet</h3>
              <p>
                Add expenses to see your spending analysis here.
              </p>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="content-card recent-transactions-card">
          <div className="panel-heading">
            <div>
              <h3>
                {searchTerm.trim()
                  ? 'Matching Transactions'
                  : 'Recent Transactions'}
              </h3>

              <p>Your latest financial activity</p>
            </div>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="recent-transactions-list">
              {recentTransactions.map((item, index) => {
                const isExpense =
                  item.type?.toLowerCase() === 'expense';

                return (
                  <div
                    className="recent-transaction"
                    key={item._id || item.id || index}
                    style={transactionRowStyle}
                  >
                    <div style={transactionInfoStyle}>
                      <strong style={transactionTitleStyle}>
                        {item.title ||
                          item.description ||
                          'Transaction'}
                      </strong>

                      <p style={transactionMetaStyle}>
                        {item.category || 'Other'}
                      </p>

                      <span style={transactionMetaStyle}>
                        {formatDate(item.date)}
                      </span>
                    </div>

                    <strong
                      style={{
                        ...transactionAmountStyle,
                        color: isExpense ? '#d45b50' : '#159765',
                      }}
                    >
                      {isExpense ? '-' : '+'}
                      {currencyAmount(item.amount)}
                    </strong>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-transactions">
              <div className="empty-icon">⇄</div>

              <h3>
                {searchTerm.trim()
                  ? 'No matching transactions'
                  : 'No transactions yet'}
              </h3>

              <p>
                {searchTerm.trim()
                  ? 'Try another search term.'
                  : 'Your transactions will appear here.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <section className="budget-page content-card" aria-labelledby="monthly-budgets">
        <div className="page-heading-row">
          <div>
            <h2 id="monthly-budgets">Monthly Budgets</h2>
            <p className="page-description">Set limits and track your spending.</p>
          </div>
          {!budgetForm && (
            <button type="button" className="primary-button" onClick={() => setBudgetForm({})}>
              + Add Budget
            </button>
          )}
        </div>

        {budgetForm && (
          <BudgetForm
            initialBudget={budgetForm.id ? budgetForm : null}
            onSubmit={saveBudget}
            onCancel={() => setBudgetForm(null)}
          />
        )}

        {budgets.length > 0 ? (
          <div className="budget-grid">
            {budgets.map((budget) => (
              <BudgetCard key={budget.id} budget={budget} onEdit={setBudgetForm} onDelete={deleteBudget} />
            ))}
          </div>
        ) : !budgetForm && (
          <p className="empty-small">Add a budget to track your first spending limit.</p>
        )}
      </section>

      <div className="bottom-grid">

        <div className="content-card">
          <div className="panel-heading">
            <div>
              <h3>Financial Insights</h3>
              <p>
                Suggestions for better money management
              </p>
            </div>
          </div>

          <div className="empty-small">
            <span>✧</span>
            <p>
              {transactions.length
                ? `You have ${transactions.length} recorded transactions.`
                : 'Insights will appear when financial data is available.'}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default BudgetPlanner;
