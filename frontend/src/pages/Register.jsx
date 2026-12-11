
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/auth.css';

const API_URL = '/api/auth';

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!name || !email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/register`,
        {
          name,
          email,
          password: form.password
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data.token) {
        localStorage.setItem('finwise-token', response.data.token);
        sessionStorage.setItem('finwise-tab-auth', 'true');
        localStorage.setItem(
          'finwise-auth-user',
          JSON.stringify(response.data.user)
        );
      }

      alert(response.data.message || 'Registration successful!');
      navigate('/');

    } catch (err) {
      console.error('Registration error:', err);

      if (err.response) {
        setError(
          err.response.data?.message ||
          `Registration failed (${err.response.status}).`
        );
      } else if (err.code === 'ECONNABORTED') {
        setError('Request timed out. Check your backend server.');
      } else {
        setError(
          'Cannot connect to server. Please start your backend server.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <h1>FinWise</h1>
        <p className="auth-brand-subtitle">SMART PERSONAL FINANCE</p>

        <div className="auth-brand-content">
          <h2>Start your financial journey.</h2>
          <p>
            Create your account and take control of
            your income, expenses and savings.
          </p>
        </div>

        <p className="auth-brand-footer">
          Smart money decisions start here.
        </p>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-container">
          <h2>Create Account</h2>
          <p className="auth-description">
            Sign up to get started with FinWise.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
