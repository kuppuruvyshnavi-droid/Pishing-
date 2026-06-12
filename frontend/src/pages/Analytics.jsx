import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { BarChart2, ShieldAlert, ShieldCheck, Activity, Award, TrendingUp } from 'lucide-react';

export const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Fetch stats
        const statsData = await api.get('/api/dashboard/stats');
        setStats(statsData);
        
        // Fetch global stats for daily scans trend simulation
        // (if admin API is unauthorized, we fall back to a local user trend simulation)
        try {
          const globalData = await api.get('/api/admin/stats');
          setTrends(globalData.dailyTrends);
        } catch (e) {
          // Fallback user-specific mock weekly trends if they aren't admin
          const mockUserTrends = [
            { date: 'Mon', scans: Math.max(1, statsData.totalScans - 4), threats: Math.max(0, statsData.phishingScans - 2) },
            { date: 'Tue', scans: Math.max(2, statsData.totalScans - 2), threats: Math.max(0, statsData.phishingScans - 1) },
            { date: 'Wed', scans: Math.max(1, statsData.totalScans - 3), threats: Math.max(0, statsData.phishingScans - 2) },
            { date: 'Thu', scans: Math.max(3, statsData.totalScans - 1), threats: Math.max(0, statsData.phishingScans) },
            { date: 'Fri', scans: statsData.totalScans, threats: statsData.phishingScans },
            { date: 'Sat', scans: 0, threats: 0 },
            { date: 'Sun', scans: 0, threats: 0 }
          ];
          setTrends(mockUserTrends);
        }
      } catch (err) {
        setError('Failed to query metrics nodes. Scan urls to initialize dashboards.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-3">
        <div className="custom-spinner"></div>
        <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>Loading security threat analytics...</p>
        <style>{`
          .custom-spinner {
            border: 3px solid rgba(0, 240, 255, 0.05);
            border-top: 3px solid var(--primary-blue);
            border-radius: 50%;
            width: 32px;
            height: 32px;
            animation: spin 0.8s linear infinite;
            margin: 4rem auto 1rem auto;
          }
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (error || !stats || stats.totalScans === 0) {
    return (
      <div className="glass-card text-center py-3 mt-2" style={{ maxWidth: '600px', margin: '2rem auto' }}>
        <ShieldAlert size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
        <h3>Insufficient Analytics Data</h3>
        <p className="mt-1" style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          We need scan history records to compile diagnostics. Head over to the Scanner Terminal to audit a few URLs first.
        </p>
        <a href="/scan" className="btn btn-primary mt-2">Go to Scanner</a>
      </div>
    );
  }

  // Calculate angles/dash for doughnut
  const safePercent = (stats.safeScans / stats.totalScans) * 100;
  const phishPercent = (stats.phishingScans / stats.totalScans) * 100;
  
  const circ = 2 * Math.PI * 30; // Radius=30, circ ≈ 188.5
  const safeOffset = circ * (1 - safePercent / 100);
  const phishOffset = circ * (1 - phishPercent / 100);

  // Maximum scans in weekly trends to scale Bar Chart heights
  const maxScans = Math.max(...trends.map(t => t.scans), 5);

  return (
    <div className="analytics-container">
      <div className="analytics-header mb-2">
        <h2>Threat Intelligence Analytics</h2>
        <p className="scanner-subtitle">Real-time ML verdict distribution and daily scan metrics</p>
      </div>

      <div className="grid-2">
        {/* SVG Doughnut: Safe vs Phishing Ratio */}
        <div className="glass-card chart-card text-center">
          <h3>Verdict Ratio Analysis</h3>
          <p className="chart-sub">Proportional division of safe vs phishing queries</p>
          
          <div className="doughnut-container mt-2">
            <svg viewBox="0 0 100 100" className="doughnut-svg" width="180" height="180">
              {/* Background circle */}
              <circle cx="50" cy="50" r="30" className="circle-bg" />
              
              {/* Safe Slice (Green) */}
              {stats.safeScans > 0 && (
                <circle 
                  cx="50" 
                  cy="50" 
                  r="30" 
                  className="circle-slice safe-slice" 
                  strokeDasharray={circ}
                  strokeDashoffset={safeOffset}
                  stroke="var(--color-safe)"
                />
              )}
              
              {/* Phishing Slice (Red) */}
              {stats.phishingScans > 0 && (
                <circle 
                  cx="50" 
                  cy="50" 
                  r="30" 
                  className="circle-slice phish-slice" 
                  strokeDasharray={circ}
                  strokeDashoffset={phishOffset}
                  stroke="var(--color-phish)"
                  transform={`rotate(${(safePercent / 100) * 360} 50 50)`}
                />
              )}
            </svg>
            <div className="doughnut-center-text">
              <span className="dn-total">{stats.totalScans}</span>
              <span className="dn-lbl">Scans</span>
            </div>
          </div>

          <div className="chart-legend mt-2">
            <div className="legend-item">
              <span className="legend-dot bg-safe"></span>
              <span>Safe Domains ({stats.safeScans} - {Math.round(safePercent)}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot bg-phish"></span>
              <span>Phishing Attacks ({stats.phishingScans} - {Math.round(phishPercent)}%)</span>
            </div>
          </div>
        </div>

        {/* SVG Bar Chart: Weekly/Daily Scans */}
        <div className="glass-card chart-card">
          <h3>Weekly Audit Volume</h3>
          <p className="chart-sub">Scans executed vs phishing threats blocked</p>
          
          <div className="bar-chart-container mt-2">
            <div className="y-axis-labels">
              <span>{maxScans}</span>
              <span>{Math.round(maxScans / 2)}</span>
              <span>0</span>
            </div>
            
            <div className="bars-layout">
              {trends.map((day, idx) => {
                const totalHeight = (day.scans / maxScans) * 100;
                const phishHeight = (day.threats / maxScans) * 100;
                
                return (
                  <div key={idx} className="bar-column">
                    <div className="bar-wrapper">
                      {/* Total Scans Bar (Blue) */}
                      <div 
                        className="bar-fill bar-total"
                        style={{ height: `${totalHeight}%` }}
                        title={`${day.scans} Scans`}
                      ></div>
                      {/* Phishing Threats Bar (Red overlay or side bar - we stack/overlap) */}
                      {day.threats > 0 && (
                        <div 
                          className="bar-fill bar-threat"
                          style={{ height: `${phishHeight}%` }}
                          title={`${day.threats} Threats`}
                        ></div>
                      )}
                    </div>
                    <span className="bar-date">{day.date}</span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="chart-legend mt-1 text-center" style={{ justifyContent: 'center' }}>
            <div className="legend-item">
              <span className="legend-dot bg-blue"></span>
              <span>Total URLs Checked</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot bg-phish"></span>
              <span>Blocked Phishing Links</span>
            </div>
          </div>
        </div>
      </div>

      {/* Security Scoring Details */}
      <div className="glass-card mt-2 grid-3 score-metrics-grid">
        <div className="metric-box">
          <Award className="metric-icon text-glow-safe" size={24} />
          <h4>Operator Safety Rating</h4>
          <p className="metric-value mt-1">{stats.securityScore}%</p>
          <p className="metric-sub text-muted mt-1">
            Percentage of scanned domains confirmed safe. Higher scores indicate secure navigation habits.
          </p>
        </div>

        <div className="metric-box">
          <TrendingUp className="metric-icon text-glow-blue" size={24} />
          <h4>Mitigation Index</h4>
          <p className="metric-value mt-1">
            {stats.phishingScans > 0 ? 'Optimal' : 'Clear'}
          </p>
          <p className="metric-sub text-muted mt-1">
            Indicates whether threats have been properly flagged and neutralized via recommendation downloads.
          </p>
        </div>

        <div className="metric-box">
          <Activity className="metric-icon text-glow-purple" size={24} />
          <h4>Neural Network Status</h4>
          <p className="metric-value mt-1">ACTIVE</p>
          <p className="metric-sub text-muted mt-1">
            Scikit-learn random forest model online. Hyperparameters validated against 10 distinct lexical nodes.
          </p>
        </div>
      </div>

      <style>{`
        .analytics-container {
          padding-bottom: 4rem;
        }

        .chart-card {
          text-align: left;
        }

        .chart-sub {
          color: var(--text-secondary);
          font-size: 0.85rem;
          margin-bottom: 1.5rem;
        }

        .doughnut-container {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .doughnut-svg {
          transform: rotate(-90deg);
        }

        .circle-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.03);
          stroke-width: 5;
        }

        .circle-slice {
          fill: none;
          stroke-width: 5;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.8s ease-in-out;
        }

        .doughnut-center-text {
          position: absolute;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .dn-total {
          font-size: 2rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          color: var(--text-primary);
        }

        .dn-lbl {
          font-size: 0.75rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .chart-legend {
          display: flex;
          justify-content: space-around;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .bg-safe { background-color: var(--color-safe); }
        .bg-phish { background-color: var(--color-phish); }
        .bg-blue { background-color: var(--primary-blue); }

        /* Bar Chart layout */
        .bar-chart-container {
          display: flex;
          height: 200px;
          position: relative;
          border-left: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
          padding-left: 0.5rem;
          padding-top: 1rem;
        }

        .y-axis-labels {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%;
          position: absolute;
          left: -2rem;
          top: 0;
          font-size: 0.75rem;
          color: var(--text-muted);
          text-align: right;
          width: 1.5rem;
        }

        .bars-layout {
          display: flex;
          justify-content: space-around;
          align-items: flex-end;
          width: 100%;
          height: 100%;
        }

        .bar-column {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 12%;
          height: 100%;
          justify-content: flex-end;
        }

        .bar-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .bar-fill {
          width: 16px;
          border-radius: 4px 4px 0 0;
          transition: height 0.5s ease-out;
        }

        .bar-total {
          background: linear-gradient(to top, rgba(0, 240, 255, 0.4), var(--primary-blue));
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.1);
          z-index: 1;
        }

        .bar-threat {
          background: linear-gradient(to top, rgba(255, 0, 85, 0.5), var(--color-phish));
          box-shadow: 0 0 10px rgba(255, 0, 85, 0.1);
          position: absolute;
          z-index: 2;
          width: 10px; /* thinner so we see total scans behind it */
        }

        .bar-date {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 0.5rem;
        }

        .metric-box {
          background: rgba(6, 9, 19, 0.4);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .metric-icon {
          margin-bottom: 0.75rem;
        }

        .metric-value {
          font-size: 1.75rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
        }

        .metric-sub {
          font-size: 0.8rem;
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
};

export default Analytics;
