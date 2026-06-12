import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Users, ShieldAlert, ShieldCheck, Database, Search, Trash2, Calendar, FileText, Activity } from 'lucide-react';

export const AdminDashboard = () => {
  const { user: currentUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState('scans'); // 'scans' or 'users'
  const [adminStats, setAdminStats] = useState(null);
  const [allScans, setAllScans] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchAdminData = async () => {
    setError('');
    try {
      const stats = await api.get('/api/admin/stats');
      setAdminStats(stats);
      
      const scans = await api.get('/api/admin/history');
      setAllScans(scans.history);
      
      const users = await api.get('/api/admin/users');
      setAllUsers(users.users);
    } catch (err) {
      setError(err.message || 'Failed to sync admin command center nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteScan = async (scanId) => {
    if (!window.confirm("Are you sure you want to permanently delete this audit record?")) return;
    
    setError('');
    setSuccess('');
    try {
      const res = await api.delete(`/api/admin/history/${scanId}`);
      setSuccess(res.message);
      // Reload lists
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to remove scan record.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (userId === currentUser.id) {
      alert("Self-destruction is prohibited. You cannot delete your own admin account.");
      return;
    }
    
    if (!window.confirm("Are you sure you want to delete this user and all associated scan histories? This action is irreversible.")) return;

    setError('');
    setSuccess('');
    try {
      const res = await api.delete(`/api/admin/users/${userId}`);
      setSuccess(res.message);
      // Reload lists
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to remove user account.');
    }
  };

  // Filter scans
  const filteredScans = allScans.filter(s => 
    s.url.toLowerCase().includes(search.toLowerCase()) ||
    s.status.toLowerCase().includes(search.toLowerCase()) ||
    s.username.toLowerCase().includes(search.toLowerCase())
  );

  // Filter users
  const filteredUsers = allUsers.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-container">
      <div className="admin-header mb-2">
        <div>
          <h2>Security Console Admin Control</h2>
          <p className="scanner-subtitle">Neutralize system logs and manage operators nodes</p>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-danger">
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert-banner alert-success">
          <span>{success}</span>
        </div>
      )}

      {/* Admin Quick Metrics Stats */}
      {adminStats && (
        <div className="grid-4 mb-2">
          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-purple-light">
              <Users size={20} className="text-glow-purple" />
            </div>
            <div>
              <span className="card-db-label">Operators Enlisted</span>
              <span className="card-db-val">{adminStats.totalUsers}</span>
            </div>
          </div>

          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-blue-light">
              <Database size={20} className="text-glow-blue" />
            </div>
            <div>
              <span className="card-db-label">Global Scans</span>
              <span className="card-db-val">{adminStats.totalScans}</span>
            </div>
          </div>

          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-safe-light">
              <ShieldCheck size={20} className="text-glow-safe" />
            </div>
            <div>
              <span className="card-db-label">Verified Safe</span>
              <span className="card-db-val text-safe">{adminStats.safeScans}</span>
            </div>
          </div>

          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-phish-light">
              <ShieldAlert size={20} className="text-glow-phish" />
            </div>
            <div>
              <span className="card-db-label">Threats Logged</span>
              <span className="card-db-val text-phish">{adminStats.phishingScans}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs and Toolbar */}
      <div className="glass-card admin-tabs-card">
        <div className="tabs-row mb-1">
          <button 
            className={`tab-btn ${activeTab === 'scans' ? 'active' : ''}`}
            onClick={() => { setActiveTab('scans'); setSearch(''); }}
          >
            <Activity size={16} />
            Scan Audits History
          </button>
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => { setActiveTab('users'); setSearch(''); }}
          >
            <Users size={16} />
            Operator Accounts ({allUsers.length})
          </button>
        </div>

        <div className="admin-toolbar mb-1">
          <div className="history-search-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="input-cyber search-input-db" 
              placeholder={activeTab === 'scans' ? 'Filter by URL, verdict, or username...' : 'Filter by operator details...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-3">
            <div className="custom-spinner"></div>
            <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>Synchronizing secure assets...</p>
          </div>
        ) : activeTab === 'scans' ? (
          filteredScans.length === 0 ? (
            <div className="text-center py-3" style={{ color: 'var(--text-secondary)' }}>
              No audit logs match search criteria.
            </div>
          ) : (
            <div className="table-container">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>Target URL</th>
                    <th>Operator</th>
                    <th>Verdict</th>
                    <th>Confidence</th>
                    <th>Risk</th>
                    <th>Audit Time</th>
                    <th style={{ textAlign: 'center' }}>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredScans.map((scan) => (
                    <tr key={scan.id}>
                      <td className="url-table-cell" title={scan.url}>
                        {scan.url.length > 40 ? `${scan.url.substring(0, 40)}...` : scan.url}
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{scan.username}</span>
                      </td>
                      <td>
                        <span className={`badge ${scan.status === 'safe' ? 'badge-safe' : 'badge-phish'}`}>
                          {scan.status}
                        </span>
                      </td>
                      <td>{scan.confidence}%</td>
                      <td>
                        <span className={`risk-indicator risk-${scan.risk_level.toLowerCase()}`}>
                          {scan.risk_level}
                        </span>
                      </td>
                      <td className="timestamp-cell">
                        {new Date(scan.scanned_at).toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button 
                          onClick={() => handleDeleteScan(scan.id)}
                          className="btn-action-delete"
                          title="Purge Audit Record"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          filteredUsers.length === 0 ? (
            <div className="text-center py-3" style={{ color: 'var(--text-secondary)' }}>
              No operator account logs match filter parameters.
            </div>
          ) : (
            <div className="table-container">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>Operator Username</th>
                    <th>Registered Email</th>
                    <th>Access Role</th>
                    <th>Enlisted Timestamp</th>
                    <th style={{ textAlign: 'center' }}>Revoke</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{u.username}</span>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="timestamp-cell">
                        {new Date(u.created_at).toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button 
                          onClick={() => handleDeleteUser(u.id)}
                          className="btn-action-delete"
                          title="Revoke and Purge Account"
                          disabled={u.id === currentUser.id}
                          style={{ opacity: u.id === currentUser.id ? 0.3 : 1, cursor: u.id === currentUser.id ? 'not-allowed' : 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      <style>{`
        .admin-container {
          padding-bottom: 4rem;
        }

        .tabs-row {
          display: flex;
          border-bottom: 1px solid var(--border-color);
          gap: 1.5rem;
        }

        .tab-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: 'Outfit', sans-serif;
          font-size: 1rem;
          font-weight: 600;
          padding: 0.75rem 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          position: relative;
          transition: color var(--transition-fast);
        }

        .tab-btn:hover {
          color: var(--primary-blue);
        }

        .tab-btn.active {
          color: var(--primary-blue);
        }

        .tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 100%;
          height: 2px;
          background-color: var(--primary-blue);
          box-shadow: 0 0 8px var(--primary-blue-glow);
        }

        .btn-action-delete {
          background: rgba(255, 0, 85, 0.05);
          color: var(--color-phish);
          border: 1px solid var(--color-phish-glow);
          border-radius: 6px;
          padding: 0.35rem 0.5rem;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .btn-action-delete:hover:not(:disabled) {
          background: var(--color-phish);
          color: var(--text-primary);
          box-shadow: 0 0 10px var(--color-phish-glow);
        }

        .custom-spinner {
          border: 3px solid rgba(0, 240, 255, 0.05);
          border-top: 3px solid var(--primary-blue);
          border-radius: 50%;
          width: 32px;
          height: 32px;
          animation: spin 0.8s linear infinite;
          margin: 2rem auto;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
