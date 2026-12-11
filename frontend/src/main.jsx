
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';

import './styles/variables.css';
import './styles/global.css';
import './styles/typography.css';
import './styles/animations.css';
import './styles/responsive.css';

import './styles/auth.css';
import './styles/dashboard.css';
import './styles/sidebar.css';
import './styles/navbar.css';
import './styles/transactions.css';
import './styles/analytics.css';
import './styles/budget.css';
import './styles/savings.css';
import './styles/insights.css';
import './styles/reports.css';
import './styles/notifications.css';
import './styles/profile.css';
import './styles/settings.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
