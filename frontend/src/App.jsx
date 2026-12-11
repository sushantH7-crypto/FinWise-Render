
import './App.css';

import {
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom';

import { useEffect, useState } from 'react';

import MainLayout from './layout/MainLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import BudgetPlanner from './pages/BudgetPlanner';
import SavingsGoals from './pages/SavingsGoals';
import Analytics from './pages/Analytics';
import Insights from './pages/Insights';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

function ProtectedLayout() {
  const [authenticated, setAuthenticated] = useState(
    sessionStorage.getItem('finwise-tab-auth') === 'true' &&
    Boolean(localStorage.getItem('finwise-token'))
  );

  useEffect(() => {
    const checkAuth = () => {
      setAuthenticated(
        sessionStorage.getItem('finwise-tab-auth') === 'true' &&
        Boolean(localStorage.getItem('finwise-token'))
      );
    };

    window.addEventListener('storage', checkAuth);

    return () => {
      window.removeEventListener('storage', checkAuth);
    };
  }, []);

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

function App() {
  const expo = import.meta.env.MODE === 'expo';
  const [guest, setGuest] = useState(() => sessionStorage.getItem('finwise-expo-guest') === 'true');

  if (expo && !guest) {
    return (
      <div className="auth-page">
        <div className="auth-brand-panel">
          <h1>FinWise</h1>
          <p className="auth-brand-subtitle">SMART PERSONAL FINANCE</p>
        </div>
        <div className="auth-form-panel">
          <div className="auth-form-container">
            <h2>FinWise Expo Demo</h2>
            <p className="auth-description">
              Explore budgets, savings goals, and spending insights. Use sample amounts.
              Your entries stay in this browser.
            </p>
            <form onSubmit={(event) => {
              event.preventDefault();
              sessionStorage.setItem('finwise-expo-guest', 'true');
              setGuest(true);
            }}>
              <button type="submit">Open demo dashboard</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={expo ? <Navigate to="/" replace /> : <Login />} />

      <Route path="/register" element={expo ? <Navigate to="/" replace /> : <Register />} />

      <Route
        path="/forgot-password"
        element={expo ? <Navigate to="/" replace /> : <ForgotPassword />}
      />

      {/* Protected Dashboard Routes */}
      <Route path="/" element={expo ? <MainLayout><Outlet /></MainLayout> : <ProtectedLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="budget" element={<BudgetPlanner />} />
        <Route path="savings" element={<SavingsGoals />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="insights" element={<Insights />} />
        <Route path="reports" element={<Reports />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Other Routes */}
      <Route path="/404" element={<NotFound />} />

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default App;
