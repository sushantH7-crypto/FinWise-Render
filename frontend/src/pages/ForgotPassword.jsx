
import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/auth.css';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    // Expo demonstration mode.
    // No actual email is sent in this mode.
    setTimeout(() => {
      setMessage(
        'Password reset instructions have been sent! Please check your inbox.'
      );

      setLoading(false);
    }, 700);
  };

  return (
    <div className="auth-page">

      {/* LEFT BRAND PANEL */}
      <div className="auth-brand-panel">
        <h1>FinWise</h1>

        <p className="auth-brand-subtitle">
          SMART PERSONAL FINANCE
        </p>

        <div className="auth-brand-content">
          <h2>Account Recovery</h2>

          <p>
            Don't worry! We're here to help you
            regain access to your FinWise account.
          </p>

          <p>✓ Secure account access</p>
          <p>✓ Simple password recovery</p>
          <p>✓ Better financial management</p>
        </div>

        <p className="auth-brand-footer">
          Your money. Your goals. Your future.
        </p>
      </div>

      {/* RIGHT FORM PANEL */}
      <div className="auth-form-panel">
        <div className="auth-form-container">

          <h2>Forgot Password?</h2>

          <p className="auth-description">
            Enter your registered email address to
            continue with password recovery.
          </p>

          {message && (
            <div
              className="auth-success-message"
              role="status"
            >
              <strong>Request submitted!</strong>
              <p>{message}</p>
            </div>
          )}

          {error && (
            <div
              className="auth-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label htmlFor="forgot-email">
              Email Address
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setMessage('');
                setError('');
              }}
              autoComplete="email"
              required
            />

            <button
              type="submit"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Send Reset Link'}
            </button>

          </form>

          <p className="auth-switch">
            Remember your password?{' '}
            <Link to="/login">
              Back to Login
            </Link>
          </p>

        </div>
      </div>

    </div>
  );
}

export default ForgotPassword;
