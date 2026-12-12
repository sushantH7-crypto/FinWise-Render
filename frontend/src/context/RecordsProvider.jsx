import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RecordsContext } from './recordsContext';

const storageKeys = {
  transactions: 'finwise-transactions',
  budgets: 'finwise-budgets',
  goals: 'finwise-savings-goals',
};

function readGuestRecords() {
  return Object.fromEntries(Object.entries(storageKeys).map(([kind, key]) => {
    try {
      const records = JSON.parse(localStorage.getItem(key) || '[]');
      return [kind, Array.isArray(records) ? records : []];
    } catch {
      return [kind, []];
    }
  }));
}

async function request(token, path = '', options = {}) {
  const response = await fetch(`/api/records${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...options.headers },
    cache: 'no-store',
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Unable to access your saved data. Try again.');
  }
  return response;
}

export default function RecordsProvider({ children, guest = false }) {
  const token = guest ? null : sessionStorage.getItem('finwise-token');
  const [records, setRecords] = useState(() => guest ? readGuestRecords() : null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const pending = useRef(false);

  useEffect(() => {
    if (guest) return;
    const controller = new AbortController();
    request(token, '', { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (!controller.signal.aborted) setRecords(data);
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [guest, token, attempt]);

  async function changeRecord(kind, id, data) {
    if (pending.current) return false;
    pending.current = true;
    setError('');
    try {
      if (!guest) {
        await request(token, `/${kind}/${id}`, data ? {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        } : { method: 'DELETE' });
      }

      const items = records[kind];
      let next;
      if (!data) {
        next = items.filter((item) => item.id !== id);
      } else if (items.some((item) => item.id === id)) {
        next = items.map((item) => item.id === id ? { ...data, id } : item);
      } else {
        const item = { ...data, id };
        next = kind === 'transactions' ? [item, ...items] : [...items, item];
      }
      if (guest) localStorage.setItem(storageKeys[kind], JSON.stringify(next));
      setRecords((current) => ({ ...current, [kind]: next }));
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    } finally {
      pending.current = false;
    }
  }

  if (!records) {
    return error ? (
      <section className="content-card">
        <p role="alert">{error}</p>
        <button onClick={() => { setError(''); setAttempt((value) => value + 1); }}>Retry</button>
        {' '}<Link to="/login">Sign in again</Link>
      </section>
    ) : <p role="status">Loading your saved data…</p>;
  }

  return (
    <RecordsContext.Provider value={{ ...records, changeRecord }}>
      {error && <p role="alert" className="content-card">{error}</p>}
      {children}
    </RecordsContext.Provider>
  );
}
