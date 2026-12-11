
import { useEffect, useMemo, useState } from 'react';

import TransactionForm from '../components/transactions/TransactionForm';
import TransactionTable from '../components/transactions/TransactionTable';
import TransactionFilter from '../components/transactions/TransactionFilter';

import {
  formatCurrency,
  getCurrency,
  getExchangeRates,
} from '../utils/currency';

import {
  calculateTotalIncome,
  calculateTotalExpenses,
} from '../utils/calculation';

const STORAGE_KEY = 'finwise-transactions';

function getSavedTransactions() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error('Unable to load transactions:', error);
    return [];
  }
}

function Transactions() {
  const [transactions, setTransactions] = useState(getSavedTransactions);
  const [currencyCode, setCurrencyCode] = useState(getCurrency);
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });
  const [ratesLoading, setRatesLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Update currency and exchange rates
  useEffect(() => {
    let active = true;

    const updateCurrency = async () => {
      const selectedCurrency = getCurrency();

      if (active) {
        setCurrencyCode(selectedCurrency);
      }

      if (selectedCurrency === 'INR') {
        if (active) {
          setExchangeRates({ INR: 1 });
          setRatesLoading(false);
        }
        return;
      }

      if (active) setRatesLoading(true);

      try {
        const rates = await getExchangeRates();

        if (active) {
          setExchangeRates(rates);
        }
      } catch (error) {
        console.error('Currency update failed:', error);
      } finally {
        if (active) setRatesLoading(false);
      }
    };

    updateCurrency();

    window.addEventListener('focus', updateCurrency);

    return () => {
      active = false;
      window.removeEventListener('focus', updateCurrency);
    };
  }, []);

  // Save transactions
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(transactions)
    );
  }, [transactions]);

  // Add or update transaction
  const addOrUpdateTransaction = (data) => {
    if (editingTransaction) {
      setTransactions((current) =>
        current.map((item) =>
          item.id === editingTransaction.id
            ? { ...data, id: item.id }
            : item
        )
      );

      setEditingTransaction(null);
    } else {
      setTransactions((current) => [
        { ...data, id: Date.now() },
        ...current,
      ]);
    }

    setShowForm(false);
  };

  // Delete transaction
  const deleteTransaction = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?'
    );

    if (!confirmed) return;

    setTransactions((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  // Edit transaction
  const editTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  // Search and filter transactions
  const filteredTransactions = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return transactions.filter((item) => {
      const title = (
        item.title || item.description || ''
      ).toLowerCase();

      const category = (
        item.category || 'Other'
      ).toLowerCase();

      const matchesSearch =
        title.includes(searchText) ||
        category.includes(searchText);

      const matchesFilter =
        filter === 'All' ||
        item.type?.toLowerCase() === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [transactions, search, filter]);

  // Calculate financial totals in INR
  const income = calculateTotalIncome(transactions);
  const expenses = calculateTotalExpenses(transactions);
  const balance = income - expenses;

  // Format amounts in selected currency
  const currency = (amount) =>
    formatCurrency(amount, currencyCode, exchangeRates);

  return (
    <section className="transactions-page">

      {/* Page Header */}
      <div className="page-heading-row">
        <div>
          <p className="welcome-label">MONEY MANAGEMENT</p>

          <h1>Transactions</h1>

          <p className="page-description">
            Track every transaction you earn and spend.
          </p>

          {currencyCode !== 'INR' && (
            <small>
              Amounts converted from INR
              {ratesLoading ? ' · Updating exchange rates...' : ''}
            </small>
          )}
        </div>

        <button
          className="primary-button"
          type="button"
          onClick={() => {
            setEditingTransaction(null);
            setShowForm((previous) => !previous);
          }}
        >
          {showForm ? 'Close Form' : '+ Add Transaction'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="transaction-summary">

        <div className="transaction-summary-card">
          <span>Total Income</span>
          <h2 className="income-text">
            {currency(income)}
          </h2>
        </div>

        <div className="transaction-summary-card">
          <span>Total Expenses</span>
          <h2 className="expense-text">
            {currency(expenses)}
          </h2>
        </div>

        <div className="transaction-summary-card">
          <span>Net Balance</span>
          <h2>{currency(balance)}</h2>
        </div>

      </div>

      {/* Transaction Form */}
      {showForm && (
        <TransactionForm
          onSubmit={addOrUpdateTransaction}
          onCancel={() => {
            setShowForm(false);
            setEditingTransaction(null);
          }}
          initialData={editingTransaction}
        />
      )}

      {/* Transaction List */}
      <div className="transaction-list-card">

        <div className="transaction-list-heading">
          <div>
            <h2>All Transactions</h2>
            <p>View and manage your financial activity.</p>
          </div>

          <span className="transaction-count">
            {filteredTransactions.length} records
          </span>
        </div>

        <TransactionFilter
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
        />

        <TransactionTable
          transactions={filteredTransactions}
          onEdit={editTransaction}
          onDelete={deleteTransaction}
          currency={currency}
        />

      </div>
    </section>
  );
}

export default Transactions;
