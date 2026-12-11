
import { useLocation } from 'react-router-dom';

const pageNames = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/analytics': 'Analytics',
  '/budget': 'Budget Planner',
  '/savings': 'Savings Goals',
  '/insights': 'Smart Insights',
  '/reports': 'Reports',
  '/notifications': 'Notifications',
  '/profile': 'My Profile',
  '/settings': 'Settings',
};

function Navbar() {
  const location = useLocation();
  const pageTitle = pageNames[location.pathname] || 'FinWise';

  return (
    <header className="topbar">
      <div>
        <p className="breadcrumb">Pages / {pageTitle}</p>
        <h2>{pageTitle}</h2>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <span>⌕</span>
          <input type="search" placeholder="Search anything..." />
        </div>

        <button
          type="button"
          className="notification-button"
          aria-label="Notifications"
          onClick={() => window.location.assign('/notifications')}
        >
          ♧
        </button>

        <div className="user-profile">
          <div className="avatar">V</div>
          <div>
            <strong>My Account</strong>
            <p>Personal Finance</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
