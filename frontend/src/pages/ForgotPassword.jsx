import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Mail, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [mockLink, setMockLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setMockLink('');

    if (!email) {
      setError('Please provide your registered email address.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post('/api/auth/forgot-password', { email });
      setSuccess(data.message);
      if (data.recovery_link) {
        setMockLink(data.recovery_link);
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="glass-card auth-card text-center">
        <div className="auth-icon-header">
          <ShieldAlert size={32} style={{ color: 'var(--color-warning)' }} />
        </div>
        
        <h2>Recover Security Credentials</h2>
        <p className="auth-card-subtitle">Enter your email to receive recovery instructions</p>

        {error && (
          <div className="alert-banner alert-danger text-center mt-1">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="recovery-success-box mt-1">
            <CheckCircle2 size={40} className="success-check-icon mb-1" />
            <p className="success-msg-text">{success}</p>
            {mockLink && (
              <div className="mock-link-container mt-1">
                <p className="mock-title">DEVELOPMENT BYPASS PINPOINT:</p>
                <code className="mock-link-code">
                  To complete recovery in local testing, click the bypass simulation link below:
                </code>
                <Link to="/login" className="btn btn-cyber mt-1 w-full" style={{fontSize: '0.85rem'}}>
                  Reset Complete (Proceed to Login)
                </Link>
              </div>
            )}
            <Link to="/login" className="btn btn-secondary w-full mt-1">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form mt-1">
            <div className="form-group">
              <label className="form-label" htmlFor="email">Registered Email</label>
              <div className="input-with-icon">
                <Mail className="input-icon" size={18} />
                <input 
                  id="email"
                  type="email" 
                  className="input-cyber"
                  placeholder="operator@phishguard.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary w-full mt-1"
              disabled={loading}
            >
              {loading ? 'Validating Email...' : 'Send Recovery Dispatch'}
            </button>
            
            <Link to="/login" className="btn btn-secondary w-full mt-1">
              Cancel
            </Link>
          </form>
        )}
      </div>

      <style>{`
        .recovery-success-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1rem 0;
        }

        .success-check-icon {
          color: var(--color-safe);
        }

        .success-msg-text {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 1.5rem;
        }

        .mock-link-container {
          background: rgba(255, 184, 0, 0.04);
          border: 1px dashed rgba(255, 184, 0, 0.2);
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 1.5rem;
          text-align: left;
          width: 100%;
        }

        .mock-title {
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
          color: var(--color-warning);
          font-size: 0.8rem;
          margin-bottom: 0.25rem;
        }

        .mock-link-code {
          font-size: 0.75rem;
          color: var(--text-secondary);
          word-break: break-all;
        }
      `}</style>
    </div>
  );
};

export default ForgotPassword;
