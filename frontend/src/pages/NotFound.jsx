
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="placeholder-page">
      <div className="placeholder-icon">404</div>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="back-dashboard">
        ← Return to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;
