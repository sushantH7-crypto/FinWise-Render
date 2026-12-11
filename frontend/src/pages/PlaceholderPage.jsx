
import { Link } from 'react-router-dom';

function PlaceholderPage({ title, description }) {
  return (
    <section className="placeholder-page">
      <div className="placeholder-icon">✧</div>

      <p className="welcome-label">FINWISE WORKSPACE</p>

      <h1>{title}</h1>
      <p>{description}</p>

      <div className="placeholder-message">
        <strong>Coming soon</strong>
        <span>This section is being developed.</span>
      </div>

      <Link to="/" className="back-dashboard">
        ← Back to Dashboard
      </Link>
    </section>
  );
}

export default PlaceholderPage;
