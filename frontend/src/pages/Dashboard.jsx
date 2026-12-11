import '../styles/dashboard.css';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  formatCurrency,
  getCurrency,
  getExchangeRates,
} from '../utils/currency';

import {
  calculateTotalIncome,
  calculateTotalExpenses,
} from '../utils/calculation';

function Dashboard() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [currency, setCurrency] = useState(getCurrency());
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });
  const [userName, setUserName] = useState('User');
  const [searchTerm, setSearchTerm] = useState('');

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
          if (active && rates) setExchangeRates(rates);
        }
      } catch (error) {
        console.error('Dashboard loading error:', error);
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
        String(value || '').toLowerCase().includes(query)
      )
    );
  }, [transactions, searchTerm]);

  const recentTransactions = useMemo(() => {
    return [...filteredTransactions]
      .sort(
        (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
      )
      .slice(0, 5);
  }, [filteredTransactions]);

  const categoryColors = [
    '#087f5b',
    '#35a982',
    '#83cdb0',
    '#f0b45b',
    '#7296bd',
  ];

  const categories = useMemo(() => {
    const totals = {};

    transactions
      .filter((item) => item.type?.toLowerCase() === 'expense')
      .forEach((item) => {
        const category = item.category || 'Other';
        totals[category] =
          (totals[category] || 0) + (Number(item.amount) || 0);
      });

    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [transactions]);

  const totalCategoryExpenses = categories.reduce(
    (sum, item) => sum + item[1],
    0
  );

  const donutStyle = useMemo(() => {
    if (!totalCategoryExpenses) return {};

    let current = 0;

    const segments = categories.map((item, index) => {
      const start = current;
      current += (item[1] / totalCategoryExpenses) * 100;

      return `${categoryColors[index]} ${start}% ${current}%`;
    });

    return {
      background: `conic-gradient(${segments.join(', ')})`,
    };
  }, [categories, totalCategoryExpenses]);

  const monthlyData = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      months.push({
        month: date.toLocaleDateString('en-US', {
          month: 'short',
        }),
        year: date.getFullYear(),
        income: 0,
        expense: 0,
      });
    }

    transactions.forEach((item) => {
      if (!item.date) return;

      const date = new Date(item.date);
      if (Number.isNaN(date.getTime())) return;

      const monthData = months.find(
        (month) =>
          month.month === date.toLocaleDateString('en-US', {
            month: 'short',
          }) &&
          month.year === date.getFullYear()
      );

      if (!monthData) return;

      const amount = Number(item.amount) || 0;

      if (item.type?.toLowerCase() === 'income') {
        monthData.income += amount;
      } else if (item.type?.toLowerCase() === 'expense') {
        monthData.expense += amount;
      }
    });

    return months;
  }, [transactions]);

  const maxMonthlyValue = Math.max(
    ...monthlyData.flatMap((item) => [
      item.income,
      item.expense,
    ]),
    1
  );

  const formatDate = (date) => {
    if (!date) return '';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return '';

    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="fin-dashboard">

      {/* Welcome Section */}
      <section className="fin-welcome">
        <div>
          <span className="fin-eyebrow">
            YOUR FINANCIAL SPACE
          </span>

          <h1>
            Welcome back, {userName} <span>✦</span>
          </h1>

          <p>
            Track your money. Understand your spending. Plan ahead.
          </p>

          {currency !== 'INR' && (
            <small>All amounts converted from INR</small>
          )}
        </div>

        <button
          className="fin-add-button"
          onClick={() => navigate('/transactions')}
        >
          + Add Transaction
        </button>
      </section>

      {/* Search */}
      <section className="fin-search">
        <span>⌕</span>

        <input
          type="search"
          placeholder="Search your transactions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {searchTerm && (
          <button onClick={() => setSearchTerm('')}>
            Clear
          </button>
        )}
      </section>

      {/* Summary */}
      <section className="fin-summary-grid">

        <div className="fin-stat-card fin-balance-card">
          <div className="fin-stat-top">
            <span>Total Balance</span>
            <span className="fin-stat-icon">◈</span>
          </div>
          <h2>{currencyAmount(balance)}</h2>
          <p>Available balance</p>
        </div>

        <div className="fin-stat-card">
          <div className="fin-stat-top">
            <span>Total Income</span>
            <span className="fin-stat-icon income">↗</span>
          </div>
          <h2>{currencyAmount(income)}</h2>
          <p>Money received</p>
        </div>

        <div className="fin-stat-card">
          <div className="fin-stat-top">
            <span>Total Expenses</span>
            <span className="fin-stat-icon expense">↘</span>
          </div>
          <h2>{currencyAmount(expenses)}</h2>
          <p>Money spent</p>
        </div>

        <div className="fin-stat-card">
          <div className="fin-stat-top">
            <span>Net Savings</span>
            <span className="fin-stat-icon savings">◎</span>
          </div>
          <h2>{currencyAmount(savings)}</h2>
          <p>Income minus expenses</p>
        </div>

      </section>

      {/* Charts */}
      <section className="fin-chart-grid">

        {/* Monthly Activity */}
        <div className="fin-panel fin-monthly-panel">
          <div className="fin-panel-heading">
            <div>
              <h3>Financial Activity</h3>
              <p>Monthly income and expenses</p>
            </div>
            <span className="fin-panel-icon">▥</span>
          </div>

          <div className="fin-chart-legend">
            <span><i className="legend-income" /> Income</span>
            <span><i className="legend-expense" /> Expenses</span>
          </div>

          <div className="fin-bar-chart">
            {monthlyData.map((item) => (
              <div
                className="fin-bar-group"
                key={`${item.month}-${item.year}`}
              >
                <div className="fin-bars">
                  <div
                    className="fin-bar income-bar"
                    style={{
                      height: `${Math.max(
                        (item.income / maxMonthlyValue) * 100,
                        item.income ? 4 : 0
                      )}%`,
                    }}
                    title={`Income: ${currencyAmount(item.income)}`}
                  />

                  <div
                    className="fin-bar expense-bar"
                    style={{
                      height: `${Math.max(
                        (item.expense / maxMonthlyValue) * 100,
                        item.expense ? 4 : 0
                      )}%`,
                    }}
                    title={`Expenses: ${currencyAmount(item.expense)}`}
                  />
                </div>

                <span className="fin-month-label">
                  {item.month}
                </span>
              </div>
            ))}
          </div>

          {!transactions.length && (
            <p className="fin-chart-empty">
              Your monthly activity will appear here after adding transactions.
            </p>
          )}
        </div>

        {/* Spending Breakdown */}
        <div className="fin-panel fin-category-panel">
          <div className="fin-panel-heading">
            <div>
              <h3>Spending Breakdown</h3>
              <p>Where your money goes</p>
            </div>
            <span className="fin-panel-icon">◉</span>
          </div>

          {categories.length > 0 ? (
            <>
              <div className="fin-donut-area">
                <div
                  className="fin-donut"
                  style={donutStyle}
                >
                  <div className="fin-donut-center">
                    <strong>
                      {currencyAmount(totalCategoryExpenses)}
                    </strong>
                    <span>Total spent</span>
                  </div>
                </div>
              </div>

              <div className="fin-category-legend">
                {categories.map(([category, amount], index) => (
                  <div
                    className="fin-category-row"
                    key={category}
                  >
                    <span
                      className="fin-category-dot"
                      style={{
                        background: categoryColors[index],
                      }}
                    />

                    <span className="fin-category-name">
                      {category}
                    </span>

                    <strong>{currencyAmount(amount)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="fin-empty-state">
              <span>◉</span>
              <h4>No spending data yet</h4>
              <p>Add an expense to see your spending breakdown.</p>
            </div>
          )}
        </div>

      </section>

      {/* Recent Transactions */}
      <section className="fin-panel fin-transactions-panel">
        <div className="fin-panel-heading">
          <div>
            <h3>
              {searchTerm.trim()
                ? 'Search Results'
                : 'Recent Transactions'}
            </h3>
            <p>
              {searchTerm.trim()
                ? `${filteredTransactions.length} matching transactions`
                : 'Your latest money movements'}
            </p>
          </div>

          <button
            className="fin-view-all"
            onClick={() => navigate('/transactions')}
          >
            View all →
          </button>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="fin-transaction-list">
            {recentTransactions.map((item, index) => {
              const isExpense =
                item.type?.toLowerCase() === 'expense';

              return (
                <div
                  className="fin-transaction-row"
                  key={item._id || item.id || index}
                >
                  <div className="fin-transaction-symbol">
                    {isExpense ? '↘' : '↗'}
                  </div>

                  <div className="fin-transaction-info">
                    <strong>
                      {item.title || item.description || 'Transaction'}
                    </strong>
                    <span>
                      {item.category || 'Other'} · {formatDate(item.date)}
                    </span>
                  </div>

                  <div className="fin-transaction-amount">
                    <strong
                      className={
                        isExpense ? 'amount-expense' : 'amount-income'
                      }
                    >
                      {isExpense ? '-' : '+'}
                      {currencyAmount(item.amount)}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="fin-empty-state">
            <span>⇄</span>
            <h4>
              {searchTerm.trim()
                ? 'No matching transactions'
                : 'No transactions yet'}
            </h4>
            <p>
              {searchTerm.trim()
                ? 'Try a different search term.'
                : 'Add your first transaction to get started.'}
            </p>
          </div>
        )}
      </section>

      {/* Quick Access */}
      <section className="fin-bottom-grid">

        <div className="fin-feature-card">
          <div className="fin-feature-icon">▤</div>
          <div>
            <h3>Manage your budget</h3>
            <p>
              Set limits, monitor expenses and stay on track.
            </p>
            <button onClick={() => navigate('/budget')}>
              Open Budget Planner →
            </button>
          </div>
        </div>

        <div className="fin-feature-card">
          <div className="fin-feature-icon">✧</div>
          <div>
            <h3>Smart Financial Insights</h3>
            <p>
              Discover spending patterns and improve money habits.
            </p>
            <button onClick={() => navigate('/insights')}>
              Explore Insights →
            </button>
          </div>
        </div>

      </section>

    </div>
  );
}

export default Dashboard;
