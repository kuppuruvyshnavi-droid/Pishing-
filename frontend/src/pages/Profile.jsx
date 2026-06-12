import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Shield, Key, Mail, Calendar } from 'lucide-react';

export const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="profile-page-wrapper">
      <div className="glass-card profile-card">
        <div className="profile-header">
          <div className="profile-avatar-wrapper">
            <User size={48} className="profile-avatar" />
          </div>
          <div>
            <h2>Security Operator Profile</h2>
            <p className="profile-subtitle">Operator System Node Diagnostics</p>
          </div>
        </div>

        <div className="profile-details-grid mt-2">
          <div className="detail-item">
            <div className="detail-label">
              <User size={16} />
              <span>Username</span>
            </div>
            <div className="detail-value">{user?.username}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">
              <Mail size={16} />
              <span>Operator Email</span>
            </div>
            <div className="detail-value">{user?.email}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">
              <Shield size={16} />
              <span>Security Clearance Level</span>
            </div>
            <div className="detail-value">
              <span className={`badge ${user?.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                {user?.role}
              </span>
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">
              <Calendar size={16} />
              <span>Enlistment Date</span>
            </div>
            <div className="detail-value">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }) : 'N/A'}
            </div>
          </div>
        </div>

        <div className="profile-footer-info mt-2 glass-card">
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <Key size={20} style={{ color: 'var(--primary-blue)', marginTop: '2px' }} />
            <div>
              <h4 style={{ fontFamily: 'Outfit, sans-serif' }}>System Access Level</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem', lineHeight: '1.4' }}>
                Your account is currently running under a secure JWT token payload. Do not expose this credentials header inside web consoles or share your authorization key with third-party extensions.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .profile-page-wrapper {
          display: flex;
          justify-content: center;
          padding: 2rem 0;
        }

        .profile-card {
          width: 100%;
          max-width: 600px;
        }

        .profile-header {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 1.5rem;
        }

        .profile-avatar-wrapper {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(0, 240, 255, 0.05);
          border: 1px solid var(--primary-blue-glow);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 15px rgba(0, 240, 255, 0.1);
        }

        .profile-avatar {
          color: var(--primary-blue);
          filter: drop-shadow(0 0 4px var(--primary-blue-glow));
        }

        .profile-subtitle {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-top: 0.25rem;
        }

        .profile-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        @media (max-width: 480px) {
          .profile-details-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
        }

        .detail-item {
          background: rgba(6, 9, 19, 0.4);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 1rem;
        }

        .detail-label {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-family: 'Outfit', sans-serif;
          font-size: 0.8rem;
          text-transform: uppercase;
          color: var(--text-muted);
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }

        .detail-value {
          font-size: 1rem;
          font-weight: 500;
          color: var(--text-primary);
          word-break: break-all;
        }
      `}</style>
    </div>
  );
};

export default Profile;
