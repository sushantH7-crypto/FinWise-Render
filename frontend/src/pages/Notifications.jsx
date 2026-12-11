
import { useEffect, useMemo, useState } from 'react';

import {
  getCurrency,
  getExchangeRates,
  formatCurrency,
} from '../utils/currency';

import '../styles/notifications.css';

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

function getSavedReadIds() {
  try {
    const data = JSON.parse(
      localStorage.getItem('finwise-read-notifications') || '[]'
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function Notifications() {
  const [filter, setFilter] = useState('All');
  const [transactions, setTransactions] = useState(getSavedTransactions);
  const [readIds, setReadIds] = useState(getSavedReadIds);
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

  const notifications = useMemo(() => {
    return transactions
      .map((item, index) => ({
        id: String(item.id || `${item.date}-${item.title}-${index}`),
        title:
          item.type === 'Income'
            ? 'Income recorded successfully'
            : 'Expense recorded',
        message: `${item.title || 'Transaction'} · ${currency(item.amount)} · ${item.category || 'Other'}`,
        date: item.date || '',
        type: item.type === 'Income' ? 'income' : 'expense',
        icon: item.type === 'Income' ? '↗' : '₹',
      }))
      .reverse();
  }, [transactions, currencyCode, exchangeRates]);

  useEffect(() => {
    localStorage.setItem(
      'finwise-read-notifications',
      JSON.stringify(readIds)
    );
  }, [readIds]);

  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item.id)
  ).length;

  const visibleNotifications = notifications.filter((item) => {
    if (filter === 'Unread') return !readIds.includes(item.id);
    if (filter === 'Read') return readIds.includes(item.id);
    return true;
  });

  function markAsRead(id) {
    setReadIds((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  }

  function markAllAsRead() {
    setReadIds((previous) => [
      ...new Set([...previous, ...notifications.map((item) => item.id)]),
    ]);
  }

  function clearRead() {
    const unreadIds = notifications
      .filter((item) => !readIds.includes(item.id))
      .map((item) => item.id);

    setReadIds(unreadIds);
  }

  return (
    <section className="notifications-page">
      <div className="notifications-header">
        <div>
          <span className="notifications-eyebrow">
            FINWISE FINANCIAL TOOLS
          </span>
          <h1>Notifications</h1>
          <p>Stay informed about your financial activity.</p>
        </div>

        <div className="notification-bell">
          ♧
          {unreadCount > 0 && (
            <span>{unreadCount > 99 ? '99+' : unreadCount}</span>
          )}
        </div>
      </div>

      <div className="notification-overview">
        <div className="notification-stat">
          <span>Total Notifications</span>
          <h2>{notifications.length}</h2>
        </div>

        <div className="notification-stat">
          <span>Unread</span>
          <h2>{unreadCount}</h2>
        </div>

        <div className="notification-stat">
          <span>Read</span>
          <h2>{notifications.length - unreadCount}</h2>
        </div>
      </div>

      <div className="notification-toolbar">
        <div>
          <h2>Recent Activity</h2>
          <p>Your transaction notifications</p>
        </div>

        <div className="notification-actions">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </button>

          <button
            type="button"
            onClick={clearRead}
            disabled={notifications.length === unreadCount}
          >
            Clear read
          </button>
        </div>
      </div>

      <div className="notification-filters">
        {['All', 'Unread', 'Read'].map((option) => (
          <button
            type="button"
            key={option}
            className={filter === option ? 'active' : ''}
            onClick={() => setFilter(option)}
          >
            {option}

            {option === 'Unread' && unreadCount > 0 && (
              <span>{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="notification-list">
        {visibleNotifications.length > 0 ? (
          visibleNotifications.map((item) => {
            const isRead = readIds.includes(item.id);

            return (
              <article
                key={item.id}
                className={`notification-item ${isRead ? 'read' : 'unread'}`}
              >
                <div className={`notification-icon ${item.type}`}>
                  {item.icon}
                </div>

                <div className="notification-details">
                  <div className="notification-title-row">
                    <h3>{item.title}</h3>
                    {!isRead && <span className="unread-dot" />}
                  </div>

                  <p>{item.message}</p>

                  <small>{item.date || 'Date not available'}</small>
                </div>

                <div className="notification-item-action">
                  {isRead ? (
                    <span className="read-label">Read</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markAsRead(item.id)}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <div className="notifications-empty">
            <span>♧</span>
            <h3>No notifications found</h3>
            <p>
              {filter === 'Unread'
                ? 'You have no unread notifications.'
                : filter === 'Read'
                  ? 'You have no read notifications.'
                  : 'Your financial activity notifications will appear here.'}
            </p>
          </div>
        )}
      </div>

      <div className="notifications-footer">
        ✦ Notifications are generated from your saved FinWise transactions.
      </div>
    </section>
  );
}

export default Notifications;
