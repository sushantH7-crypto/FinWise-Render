
import { useEffect, useMemo, useState } from 'react';

import {
  getCurrency,
  getExchangeRates,
  formatCurrency,
} from '../utils/currency';

import '../styles/analytics.css';

const STORAGE_KEY = 'finwise-transactions';

const categoryColors = [
  '#087f5b',
  '#20a879',
  '#58bd98',
  '#8bcdb8',
  '#b1ddcf',
  '#397e68',
  '#a5b9af',
  '#65a58c',
];

function getTransactions() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function Analytics() {
  const [period, setPeriod] = useState('all');
  const [transactions, setTransactions] = useState(getTransactions);
  const [currencyCode, setCurrencyCode] = useState(getCurrency);
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });

  useEffect(() => {
    let active = true;

    async function updateCurrency() {
      const selectedCurrency = getCurrency();

      if (active) setCurrencyCode(selectedCurrency);

      if (selectedCurrency === 'INR') {
        if (active) setExchangeRates({ INR: 1 });
        return;
      }

      const rates = await getExchangeRates();

      if (active) setExchangeRates(rates);
    }

    function refreshTransactions() {
      setTransactions(getTransactions());
    }

    updateCurrency();
    window.addEventListener('focus', updateCurrency);
    window.addEventListener('focus', refreshTransactions);
    window.addEventListener('storage', refreshTransactions);

    return () => {
      active = false;
      window.removeEventListener('focus', updateCurrency);
      window.removeEventListener('focus', refreshTransactions);
      window.removeEventListener('storage', refreshTransactions);
    };
  }, []);

  function currency(value) {
    return formatCurrency(value, currencyCode, exchangeRates);
  }

  // FILTER TRANSACTIONS

  const filteredTransactions = useMemo(() => {
    if (period === 'all') return transactions;

    const now = new Date();
    const months = period === '3' ? 3 : 6;

    const start = new Date(
      now.getFullYear(),
      now.getMonth() - months + 1,
      1
    );

    return transactions.filter((item) => {
      const date = new Date(`${item.date}T00:00:00`);

      return (
        !Number.isNaN(date.getTime()) &&
        date >= start &&
        date <= now
      );
    });
  }, [transactions, period]);

  // FINANCIAL TOTALS

  const income = filteredTransactions
    .filter((item) => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const expenses = filteredTransactions
    .filter((item) => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const balance = income - expenses;

  const savingsRate =
    income > 0 ? (balance / income) * 100 : 0;

  // MONTHLY GRAPH

  const monthlyData = useMemo(() => {
    const months = [];
    const count = period === '3' ? 3 : 6;

    for (let i = count - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = date.getMonth();

      const monthTransactions = filteredTransactions.filter((item) => {
        const transactionDate = new Date(`${item.date}T00:00:00`);

        return (
          !Number.isNaN(transactionDate.getTime()) &&
          transactionDate.getFullYear() === year &&
          transactionDate.getMonth() === month
        );
      });

      months.push({
        label: date.toLocaleDateString('en-IN', {
          month: 'short',
        }),

        income: monthTransactions
          .filter((item) => item.type === 'Income')
          .reduce((sum, item) => sum + Number(item.amount || 0), 0),

        expense: monthTransactions
          .filter((item) => item.type === 'Expense')
          .reduce((sum, item) => sum + Number(item.amount || 0), 0),
      });
    }

    return months;
  }, [filteredTransactions, period]);

  const maxMonthlyValue = Math.max(
    1,
    ...monthlyData.flatMap((item) => [
      item.income,
      item.expense,
    ])
  );

  // EXPENSE CATEGORY TOTALS

  const categoryData = useMemo(() => {
    const totals = {};

    filteredTransactions
      .filter((item) => item.type === 'Expense')
      .forEach((item) => {
        const category = item.category || 'Other';

        totals[category] =
          (totals[category] || 0) +
          Number(item.amount || 0);
      });

    return Object.entries(totals)
      .map(([name, amount]) => ({
        name,
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions]);

  const totalCategoryExpenses = categoryData.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  // DONUT CHART

  let currentPercentage = 0;

  const donutSegments = categoryData.map((item, index) => {
    const percentage =
      totalCategoryExpenses > 0
        ? (item.amount / totalCategoryExpenses) * 100
        : 0;

    const segment = {
      ...item,
      percentage,
      color: categoryColors[index % categoryColors.length],
      start: currentPercentage,
      end: currentPercentage + percentage,
    };

    currentPercentage += percentage;

    return segment;
  });

  const donutBackground = categoryData.length
    ? `conic-gradient(${donutSegments
        .map(
          (item) =>
            `${item.color} ${item.start}% ${item.end}%`
        )
        .join(', ')})`
    : '#e9f0ec';

  const maxCategoryValue = Math.max(
    1,
    ...categoryData.map((item) => item.amount)
  );

  // ACTIVITY DETAILS

  const incomeCount = filteredTransactions.filter(
    (item) => item.type === 'Income'
  ).length;

  const expenseCount = filteredTransactions.filter(
    (item) => item.type === 'Expense'
  ).length;

  const highestExpense = Math.max(
    0,
    ...filteredTransactions
      .filter((item) => item.type === 'Expense')
      .map((item) => Number(item.amount || 0))
  );

  const highestCategory = categoryData[0];

  return (
    <section className="analytics-page">

      {/* HEADER */}

      <div className="analytics-header">
        <div>
          <p className="welcome-label">
            FINANCIAL OVERVIEW
          </p>

          <h1>Analytics</h1>

          <p className="page-description">
            Understand your money, spending habits and financial progress.
          </p>

          {currencyCode !== 'INR' && (
            <small>Amounts converted from INR</small>
          )}
        </div>

        <select
          className="analytics-period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option value="all">All Time</option>
          <option value="3">Last 3 Months</option>
          <option value="6">Last 6 Months</option>
        </select>
      </div>

      {/* SUMMARY CARDS */}

      <div className="analytics-summary-grid">

        <div className="analytics-summary-card">
          <div className="analytics-card-top">
            <span>Total Income</span>
            <span className="analytics-icon income-bg">↗</span>
          </div>

          <h2 className="income-text">
            {currency(income)}
          </h2>

          <p>Money received</p>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-card-top">
            <span>Total Expenses</span>
            <span className="analytics-icon expense-bg">↘</span>
          </div>

          <h2 className="expense-text">
            {currency(expenses)}
          </h2>

          <p>Money spent</p>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-card-top">
            <span>Net Balance</span>
            <span className="analytics-icon balance-bg">₹</span>
          </div>

          <h2>{currency(balance)}</h2>

          <p>Income minus expenses</p>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-card-top">
            <span>Savings Rate</span>
            <span className="analytics-icon savings-bg">%</span>
          </div>

          <h2>{savingsRate.toFixed(1)}%</h2>

          <p>Balance as a share of income</p>
        </div>

      </div>

      {/* MONTHLY INCOME AND EXPENSE GRAPH */}

      <div className="analytics-charts-grid">

        <div className="analytics-panel monthly-panel">

          <div className="analytics-panel-heading">
            <div>
              <h2>Income vs Expenses</h2>
              <p>Your monthly financial activity</p>
            </div>

            <div className="chart-legend">
              <span>
                <i className="legend-income" />
                Income
              </span>

              <span>
                <i className="legend-expense" />
                Expense
              </span>
            </div>
          </div>

          <div className="monthly-chart">

            {monthlyData.map((item, index) => (
              <div
                className="monthly-chart-column"
                key={`${item.label}-${index}`}
              >

                <div className="monthly-bars">

                  <div
                    className="monthly-bar income-bar"
                    style={{
                      height: `${
                        (item.income / maxMonthlyValue) * 100
                      }%`,
                    }}
                    title={`Income: ${currency(item.income)}`}
                  />

                  <div
                    className="monthly-bar expense-bar"
                    style={{
                      height: `${
                        (item.expense / maxMonthlyValue) * 100
                      }%`,
                    }}
                    title={`Expenses: ${currency(item.expense)}`}
                  />

                </div>

                <span>{item.label}</span>

              </div>
            ))}

          </div>

          {monthlyData.every(
            (item) => item.income === 0 && item.expense === 0
          ) && (
            <p className="analytics-chart-note">
              Add transactions to see your monthly graph.
            </p>
          )}

        </div>

        {/* CATEGORY DONUT CHART */}

        <div className="analytics-panel category-panel">

          <div className="analytics-panel-heading">
            <div>
              <h2>Expense Categories</h2>
              <p>Where your money goes</p>
            </div>

            <span className="analytics-chart-icon">◉</span>
          </div>

          {categoryData.length === 0 ? (

            <div className="analytics-empty">
              <span>◎</span>
              <p>No expense data available yet.</p>
            </div>

          ) : (

            <>
              <div className="analytics-donut-layout">

                <div
                  className="analytics-donut-chart"
                  style={{ background: donutBackground }}
                  role="img"
                  aria-label="Expense distribution by category"
                >
                  <div className="analytics-donut-center">
                    <strong>{currency(expenses)}</strong>
                    <span>Total Expenses</span>
                  </div>
                </div>

                <div className="analytics-category-legend">

                  {donutSegments.map((item) => (
                    <div
                      className="analytics-category-legend-item"
                      key={item.name}
                    >
                      <i
                        style={{ background: item.color }}
                      />

                      <div>
                        <span>{item.name}</span>
                        <strong>
                          {item.percentage.toFixed(1)}%
                        </strong>
                      </div>
                    </div>
                  ))}

                </div>

              </div>

              <div className="analytics-category-total">
                <span>Largest spending category</span>

                <strong>
                  {highestCategory?.name || 'None'}
                </strong>
              </div>
            </>

          )}

        </div>

      </div>

      {/* CATEGORY BREAKDOWN */}

      <div className="analytics-panel analytics-category-breakdown">

        <div className="analytics-panel-heading">
          <div>
            <h2>Spending Breakdown</h2>
            <p>Detailed expense comparison by category</p>
          </div>
        </div>

        {categoryData.length === 0 ? (

          <div className="analytics-empty">
            <span>📊</span>
            <p>Your category breakdown will appear here.</p>
          </div>

        ) : (

          <div className="category-list">

            {categoryData.map((item, index) => {
              const percentage =
                totalCategoryExpenses > 0
                  ? (item.amount / totalCategoryExpenses) * 100
                  : 0;

              return (
                <div
                  className="category-item"
                  key={item.name}
                >

                  <div className="category-item-heading">

                    <span>
                      <i
                        style={{
                          background:
                            categoryColors[
                              index % categoryColors.length
                            ],
                        }}
                      />

                      {item.name}
                    </span>

                    <strong>{currency(item.amount)}</strong>

                  </div>

                  <div className="category-track">

                    <div
                      className="category-fill"
                      style={{
                        width: `${
                          (item.amount / maxCategoryValue) * 100
                        }%`,

                        background:
                          categoryColors[
                            index % categoryColors.length
                          ],
                      }}
                    />

                  </div>

                  <small className="category-percentage">
                    {percentage.toFixed(1)}% of total expenses
                  </small>

                </div>
              );
            })}

          </div>

        )}

      </div>

      {/* FINANCIAL ACTIVITY */}

      <div className="analytics-panel transaction-insights">

        <div className="analytics-panel-heading">
          <div>
            <h2>Financial Activity</h2>
            <p>Summary of your selected period</p>
          </div>

          <span className="analytics-record-count">
            {filteredTransactions.length} records
          </span>
        </div>

        <div className="activity-grid">

          <div>
            <span>Income Transactions</span>
            <strong>{incomeCount}</strong>
          </div>

          <div>
            <span>Expense Transactions</span>
            <strong>{expenseCount}</strong>
          </div>

          <div>
            <span>Highest Expense</span>
            <strong>{currency(highestExpense)}</strong>
          </div>

        </div>

      </div>

    </section>
  );
}

export default Analytics;
