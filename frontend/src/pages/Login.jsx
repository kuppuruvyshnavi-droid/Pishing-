import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertTriangle, ShieldCheck } from 'lucide-react';

export const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Display message if token expired or redirected
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('expired') === 'true') {
      setInfoMessage('Your security session has expired. Please log in again.');
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    
    if (!identifier || !password) {
      setError('Please provide your username/email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(identifier, password);
      // Retrieve redirect route from state, or default to dashboard
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="glass-card auth-card text-center">
        <div className="auth-icon-header">
          <ShieldCheck size={32} className="auth-header-logo" />
        </div>
        
        <h2>Access Secure Console</h2>
        <p className="auth-card-subtitle">Sign in to review scan analytics and audit logs</p>

        {infoMessage && (
          <div className="alert-banner alert-info text-center mt-1">
            <span>{infoMessage}</span>
          </div>
        )}

        {error && (
          <div className="alert-banner alert-danger text-center mt-1">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form mt-1">
          <div className="form-group">
            <label className="form-label" htmlFor="identifier">Username or Email</label>
            <div className="input-with-icon">
              <Mail className="input-icon" size={18} />
              <input 
                id="identifier"
                type="text" 
                className="input-cyber"
                placeholder="enter username or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label className="form-label" htmlFor="password">Security Password</label>
              <Link to="/forgot-password" style={{
                color: 'var(--primary-blue)', 
                fontSize: '0.8rem', 
                textDecoration: 'none'
              }}>
                Forgot?
              </Link>
            </div>
            <div className="input-with-icon">
              <Lock className="input-icon" size={18} />
              <input 
                id="password"
                type="password" 
                className="input-cyber"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-full mt-1"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer-text mt-2">
          New system operator? <Link to="/register" className="auth-link">Create an Account</Link>
        </p>
      </div>

      <style>{`
        .auth-page-container {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 3rem 1rem;
          min-height: calc(100vh - var(--header-height) - 150px);
        }

        .auth-card {
          width: 100%;
          max-width: 440px;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4);
        }

        .auth-icon-header {
          width: 60px;
          height: 60px;
          background: rgba(0, 240, 255, 0.05);
          border: 1px solid var(--primary-blue-glow);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem auto;
          box-shadow: 0 0 15px rgba(0, 240, 255, 0.1);
        }

        .auth-header-logo {
          color: var(--primary-blue);
          filter: drop-shadow(0 0 4px var(--primary-blue-glow));
        }

        .auth-card-subtitle {
          color: var(--text-secondary);
          font-size: 0.875rem;
          margin-top: 0.25rem;
          margin-bottom: 1.5rem;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-with-icon .input-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
          pointer-events: none;
        }

        .input-with-icon .input-cyber {
          padding-left: 2.75rem;
        }

        .label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .w-full {
          width: 100%;
        }

        .auth-footer-text {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .auth-link {
          color: var(--primary-blue);
          text-decoration: none;
          font-weight: 500;
        }

        .auth-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default Login;
