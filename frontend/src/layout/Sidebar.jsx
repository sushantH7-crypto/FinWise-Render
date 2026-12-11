
import { NavLink } from 'react-router-dom';

const menuItems = [
  { name: 'Dashboard', path: '/', icon: '🏠' },
  { name: 'Transactions', path: '/transactions', icon: '💳' },
  { name: 'Budget Planner', path: '/budget', icon: '📊' },
  { name: 'Savings Goals', path: '/savings', icon: '🎯' },
  { name: 'Analytics', path: '/analytics', icon: '📈' },
  { name: 'Smart Insights', path: '/insights', icon: '💡' },
  { name: 'Reports', path: '/reports', icon: '📄' },
  { name: 'Notifications', path: '/notifications', icon: '🔔' },
  { name: 'My Profile', path: '/profile', icon: '👤' },
  { name: 'Settings', path: '/settings', icon: '⚙️' },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>FinWise</h2>
        <p>Personal Finance</p>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-auth">
        <p>ACCOUNT</p>
        <NavLink to="/login" className="sidebar-link">
          <span>🔐</span>
          <span>Login</span>
        </NavLink>
        <NavLink to="/register" className="sidebar-link">
          <span>📝</span>
          <span>Register</span>
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
