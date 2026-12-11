
import { useEffect, useMemo, useState } from 'react';

import {
  getCurrency,
  getExchangeRates,
  formatCurrency,
} from '../utils/currency';

import '../styles/insights.css';

function getSavedTransactions() {
  try {
    const saved = JSON.parse(
      localStorage.getItem('finwise-transactions') || '[]'
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function Insights() {
  const [transactions, setTransactions] = useState(getSavedTransactions);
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
      setTransactions(getSavedTransactions());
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

  function currency(amount) {
    return formatCurrency(amount, currencyCode, exchangeRates);
  }

  const income = transactions
    .filter((item) => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const expenses = transactions
    .filter((item) => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const balance = income - expenses;

  const categoryTotals = useMemo(() => {
    return transactions
      .filter((item) => item.type === 'Expense')
      .reduce((result, item) => {
        const category = item.category || 'Other';

        result[category] =
          (result[category] || 0) + Number(item.amount || 0);

        return result;
      }, {});
  }, [transactions]);

  const categories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1]);

  const highestCategory = categories[0];

  const savingsRate =
    income > 0 ? Math.max(0, (balance / income) * 100) : 0;

  return (
    <section className="insights-page">
      <div className="insights-header">
        <div>
          <p className="insights-eyebrow">FINWISE INTELLIGENCE</p>
          <h1>Smart Insights</h1>
          <p>
            Understand your money better with insights from your
            financial activity.
          </p>

          {currencyCode !== 'INR' && (
            <small>Amounts converted from INR</small>
          )}
        </div>

        <div className="insights-header-icon">✦</div>
      </div>

      <div className="insights-summary-grid">
        <div className="insight-summary-card income-card">
          <span>Total Income</span>
          <h2>{currency(income)}</h2>
          <small>Based on recorded income</small>
        </div>

        <div className="insight-summary-card expense-card">
          <span>Total Expenses</span>
          <h2>{currency(expenses)}</h2>
          <small>Based on recorded expenses</small>
        </div>

        <div className="insight-summary-card balance-card">
          <span>Remaining Balance</span>
          <h2>{currency(balance)}</h2>
          <small>Income minus expenses</small>
        </div>

        <div className="insight-summary-card savings-card">
          <span>Balance Percentage</span>
          <h2>{savingsRate.toFixed(1)}%</h2>
          <small>Of recorded income remaining</small>
        </div>
      </div>

      <div className="insights-content-grid">
        <div className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <span className="panel-label">SPENDING ANALYSIS</span>
              <h2>Where Your Money Goes</h2>
            </div>

            <span className="panel-icon">◈</span>
          </div>

          {categories.length > 0 ? (
            <div className="insight-category-list">
              {categories.map(([category, amount]) => {
                const percentage =
                  expenses > 0 ? (amount / expenses) * 100 : 0;

                return (
                  <div className="insight-category" key={category}>
                    <div className="category-info">
                      <strong>{category}</strong>
                      <span>{currency(amount)}</span>
                    </div>

                    <div className="category-progress">
                      <div
                        className="category-progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <small>{percentage.toFixed(1)}% of expenses</small>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="insights-empty">
              <span>◌</span>
              <h3>No spending data yet</h3>
              <p>
                Add expense transactions to see your category analysis.
              </p>
            </div>
          )}
        </div>

        <div className="insights-panel recommendations-panel">
          <div className="insights-panel-heading">
            <div>
              <span className="panel-label">PERSONALIZED SUMMARY</span>
              <h2>Financial Observations</h2>
            </div>

            <span className="panel-icon">✧</span>
          </div>

          <div className="recommendation-list">
            {transactions.length === 0 ? (
              <div className="recommendation-item">
                <span className="recommendation-icon">＋</span>

                <div>
                  <strong>Start tracking your money</strong>
                  <p>
                    Add income and expenses to receive useful
                    financial observations.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="recommendation-item">
                  <span className="recommendation-icon">₹</span>

                  <div>
                    <strong>Income and expenses</strong>
                    <p>
                      Your recorded income is {currency(income)}
                      {' '}and your recorded expenses are {currency(expenses)}.
                    </p>
                  </div>
                </div>

                <div className="recommendation-item">
                  <span className="recommendation-icon">◈</span>

                  <div>
                    <strong>Highest spending category</strong>
                    <p>
                      {highestCategory
                        ? `${highestCategory[0]} has the highest recorded spending at ${currency(highestCategory[1])}.`
                        : 'Add expense records to identify your highest spending category.'}
                    </p>
                  </div>
                </div>

                <div className="recommendation-item">
                  <span className="recommendation-icon">✦</span>

                  <div>
                    <strong>Remaining balance</strong>
                    <p>
                      {balance >= 0
                        ? `You have ${currency(balance)} remaining from your recorded income.`
                        : `Your recorded expenses exceed your income by ${currency(Math.abs(balance))}.`}
                    </p>
                  </div>
                </div>

                <div className="recommendation-item">
                  <span className="recommendation-icon">↗</span>

                  <div>
                    <strong>Saving observation</strong>
                    <p>
                      {income > 0
                        ? `${savingsRate.toFixed(1)}% of your recorded income remains after expenses.`
                        : 'Add an income transaction to calculate your balance percentage.'}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="insights-footer">
        <span>✦</span>
        Insights are calculated from your recorded transactions.
      </div>
    </section>
  );
}

export default Insights;
