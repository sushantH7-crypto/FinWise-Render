
import { useEffect, useState } from 'react';

import {
  getCurrency,
  getExchangeRates,
  formatCurrency,
} from '../utils/currency';

import '../styles/reports.css';

function getSavedTransactions() {
  try {
    const data = JSON.parse(
      localStorage.getItem('finwise-transactions') || '[]'
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function Reports() {
  const [selectedMonth, setSelectedMonth] = useState('all');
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

  const months = [
    ...new Set(
      transactions
        .filter((item) => item.date)
        .map((item) => String(item.date).slice(0, 7))
    ),
  ].sort().reverse();

  const filteredTransactions = transactions.filter((item) => {
    if (selectedMonth === 'all') return true;

    return String(item.date || '').startsWith(selectedMonth);
  });

  const income = filteredTransactions
    .filter((item) => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const expenses = filteredTransactions
    .filter((item) => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const balance = income - expenses;

  const categoryData = filteredTransactions
    .filter((item) => item.type === 'Expense')
    .reduce((result, item) => {
      const category = item.category || 'Other';

      result[category] =
        (result[category] || 0) + Number(item.amount || 0);

      return result;
    }, {});

  const categories = Object.entries(categoryData)
    .sort((a, b) => b[1] - a[1]);

  const handleDownload = () => {
    const headings = [
      'Title',
      'Type',
      'Category',
      'Amount (INR)',
      'Date',
      'Note',
    ];

    const rows = filteredTransactions.map((item) => [
      item.title,
      item.type,
      item.category,
      item.amount,
      item.date,
      item.note || '',
    ]);

    const csv = [headings, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? '').replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'FinWise-Financial-Report.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <section className="reports-page">
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">FINWISE FINANCIAL TOOLS</span>
          <h1>Financial Reports</h1>
          <p>Review and understand your financial performance.</p>

          {currencyCode !== 'INR' && (
            <small>Amounts converted from INR</small>
          )}
        </div>

        <button
          type="button"
          className="report-download-btn"
          onClick={handleDownload}
        >
          ↓ Download CSV
        </button>
      </div>

      <div className="reports-filter">
        <div>
          <strong>Financial Overview</strong>
          <p>Select a period to view your report.</p>
        </div>

        <select
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
        >
          <option value="all">All Time</option>

          {months.map((month) => (
            <option key={month} value={month}>
              {new Date(month + '-02').toLocaleDateString('en-IN', {
                month: 'long',
                year: 'numeric',
              })}
            </option>
          ))}
        </select>
      </div>

      <div className="reports-summary-grid">
        <div className="report-card report-income">
          <span>Total Income</span>
          <h2>{currency(income)}</h2>
          <small>Recorded earnings</small>
        </div>

        <div className="report-card report-expense">
          <span>Total Expenses</span>
          <h2>{currency(expenses)}</h2>
          <small>Recorded spending</small>
        </div>

        <div className="report-card report-balance">
          <span>Net Balance</span>
          <h2>{currency(balance)}</h2>
          <small>Income minus expenses</small>
        </div>
      </div>

      <div className="reports-content-grid">
        <div className="reports-panel">
          <div className="reports-panel-title">
            <div>
              <span>SPENDING BREAKDOWN</span>
              <h2>Category Report</h2>
            </div>

            <span className="report-icon">◈</span>
          </div>

          {categories.length > 0 ? (
            categories.map(([category, amount]) => {
              const percentage =
                expenses > 0 ? (amount / expenses) * 100 : 0;

              return (
                <div className="report-category" key={category}>
                  <div className="report-category-info">
                    <strong>{category}</strong>
                    <span>{currency(amount)}</span>
                  </div>

                  <div className="report-progress">
                    <div
                      className="report-progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>{percentage.toFixed(1)}% of expenses</small>
                </div>
              );
            })
          ) : (
            <div className="report-empty">
              <span>◌</span>
              <h3>No expense records</h3>
              <p>Add expense transactions to generate a report.</p>
            </div>
          )}
        </div>

        <div className="reports-panel">
          <div className="reports-panel-title">
            <div>
              <span>TRANSACTION HISTORY</span>
              <h2>Recent Records</h2>
            </div>

            <span className="report-icon">▤</span>
          </div>

          {filteredTransactions.length > 0 ? (
            <div className="report-table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Type</th>
                    <th>Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {[...filteredTransactions]
                    .sort((a, b) =>
                      String(b.date || '').localeCompare(
                        String(a.date || '')
                      )
                    )
                    .map((item, index) => (
                      <tr key={item.id || index}>
                        <td>
                          <strong>{item.title}</strong>
                          <small>
                            {item.category} · {item.date}
                          </small>
                        </td>

                        <td>
                          <span
                            className={
                              item.type === 'Income'
                                ? 'report-type-income'
                                : 'report-type-expense'
                            }
                          >
                            {item.type}
                          </span>
                        </td>

                        <td
                          className={
                            item.type === 'Income'
                              ? 'report-amount-income'
                              : 'report-amount-expense'
                          }
                        >
                          {item.type === 'Income' ? '+' : '-'}
                          {currency(item.amount)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="report-empty">
              <span>▤</span>
              <h3>No transactions found</h3>
              <p>Your financial records will appear here.</p>
            </div>
          )}
        </div>
      </div>

      <div className="reports-footer">
        ✦ Report generated using your recorded FinWise transactions.
      </div>
    </section>
  );
}

export default Reports;
