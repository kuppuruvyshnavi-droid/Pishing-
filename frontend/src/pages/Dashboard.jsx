import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { jsPDF } from 'jspdf';
import { Search, Download, ShieldCheck, ShieldAlert, BarChart2, Activity, ExternalLink, RefreshCw } from 'lucide-react';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setError('');
    try {
      const statsData = await api.get('/api/dashboard/stats');
      setStats(statsData);
      
      const historyData = await api.get(`/api/dashboard/history?search=${search}&status=${statusFilter}`);
      setHistory(historyData.history);
    } catch (err) {
      setError('Failed to fetch dashboard records. Verify server connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter]);

  const downloadPDFReport = (record) => {
    if (!record || !record.report) return;
    
    const { url, status, confidence, risk_level, scanned_at } = record;
    const { title, summary, recommendations } = record.report;
    
    const doc = new jsPDF();
    const timestamp = new Date(scanned_at).toLocaleString();

    // Border Header
    doc.setFillColor(6, 9, 19);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(0, 240, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('PHISHGUARD AI', 15, 25);
    
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('SECURITY AUDIT REPORT (ARCHIVED RECORD)', 15, 32);

    // Audit Info
    doc.setTextColor(6, 9, 19);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Threat Scan Metadata', 15, 55);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(`Target URL:`, 15, 63);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(url, 45, 63);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(`Scanned On:`, 15, 70);
    doc.setTextColor(0, 0, 0);
    doc.text(timestamp, 45, 70);

    // Divider
    doc.setDrawColor(220, 220, 220);
    doc.line(15, 75, 195, 75);

    // Threat Verdict Box
    doc.setFillColor(245, 247, 250);
    doc.rect(15, 80, 180, 35, 'F');
    
    const isSafe = status === 'safe';
    const verdictColor = isSafe ? [0, 200, 100] : [255, 0, 85];
    
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(80, 80, 80);
    doc.text('VERDICT:', 20, 90);
    
    doc.setFontSize(18);
    doc.setTextColor(verdictColor[0], verdictColor[1], verdictColor[2]);
    doc.text(status.toUpperCase(), 45, 91);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(`AI Confidence:`, 20, 98);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(`${confidence}%`, 48, 98);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(`Risk Severity:`, 20, 105);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(risk_level === 'High' ? 255 : 0, risk_level === 'Low' ? 150 : 0, 0);
    doc.text(risk_level, 48, 105);

    let currentY = 125;

    // Description text
    doc.setTextColor(6, 9, 19);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Summary Assessment', 15, currentY);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    const summaryLines = doc.splitTextToSize(summary, 175);
    doc.text(summaryLines, 15, currentY + 8);

    currentY += 15 + (summaryLines.length * 5);

    // Check page break before Recommendations
    if (currentY > 230) {
      doc.addPage();
      currentY = 25;
    } else {
      currentY += 10;
    }

    // Recommendations Block
    doc.setTextColor(6, 9, 19);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Incident Mitigation Recommendations', 15, currentY);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    
    let recY = currentY + 8;
    const recs = recommendations.split('\n');
    recs.forEach(rec => {
      if (rec.trim()) {
        const cleanRec = rec.replace(/^-\s*/, '');
        const lines = doc.splitTextToSize(`• ${cleanRec}`, 175);
        lines.forEach(line => {
          if (recY > 280) {
            doc.addPage();
            recY = 25;
          }
          doc.text(line, 15, recY);
          recY += 6;
        });
      }
    });

    doc.save(`PhishGuard_Report_${record.id}.pdf`);
  };

  const downloadAllHistoryCSV = () => {
    if (history.length === 0) return;
    
    const headers = ['Scan ID', 'URL', 'Status', 'Confidence %', 'Risk Level', 'Scanned At'];
    const rows = history.map(r => [
      r.id,
      `"${r.url.replace(/"/g, '""')}"`,
      r.status,
      r.confidence,
      r.risk_level,
      r.scanned_at
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `phishguard_scan_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header mb-2">
        <div>
          <h2>User Security Dashboard</h2>
          <p className="scanner-subtitle">Review personal URLs audited and risk metrics</p>
        </div>
        <button onClick={fetchData} className="btn btn-secondary flex-center-btn" title="Refresh Dashboard">
          <RefreshCw size={16} />
          Sync Node
        </button>
      </div>

      {error && (
        <div className="alert-banner alert-danger">
          <span>{error}</span>
        </div>
      )}

      {/* Stats Widget Row */}
      {stats && (
        <div className="grid-4 mb-2">
          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-blue-light">
              <Activity size={20} className="text-glow-blue" />
            </div>
            <div>
              <span className="card-db-label">Total Audited</span>
              <span className="card-db-val">{stats.totalScans}</span>
            </div>
          </div>

          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-safe-light">
              <ShieldCheck size={20} className="text-glow-safe" />
            </div>
            <div>
              <span className="card-db-label">Safe Domains</span>
              <span className="card-db-val text-safe">{stats.safeScans}</span>
            </div>
          </div>

          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-phish-light">
              <ShieldAlert size={20} className="text-glow-phish" />
            </div>
            <div>
              <span className="card-db-label">Threats Detected</span>
              <span className="card-db-val text-phish">{stats.phishingScans}</span>
            </div>
          </div>

          <div className="glass-card stat-card-db">
            <div className="card-db-icon-wrap bg-purple-light">
              <BarChart2 size={20} className="text-glow-purple" />
            </div>
            <div>
              <span className="card-db-label">Safety Rating</span>
              <span className="card-db-val">{stats.securityScore}%</span>
            </div>
          </div>
        </div>
      )}

      {/* History Controls Table */}
      <div className="glass-card main-history-card">
        <div className="history-toolbar-layout">
          <div className="history-search-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="input-cyber search-input-db" 
              placeholder="Search audited domains..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="history-filter-wrapper">
            <select 
              className="input-cyber filter-dropdown"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Scans</option>
              <option value="safe">Safe Only</option>
              <option value="phishing">Phishing Only</option>
            </select>

            <button onClick={downloadAllHistoryCSV} className="btn btn-secondary" disabled={history.length === 0}>
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-3">
            <div className="custom-spinner"></div>
            <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>Loading scan history logs...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-3 history-empty-box">
            <ShieldCheck size={48} className="empty-shield-icon" />
            <h3>No Scan Records Found</h3>
            <p className="mt-1">
              Analyze a URL to populate your personal security log database.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="cyber-table">
              <thead>
                <tr>
                  <th>URL Address</th>
                  <th>Verdict</th>
                  <th>Confidence</th>
                  <th>Severity</th>
                  <th>Scan Timestamp</th>
                  <th style={{ textAlign: 'center' }}>Reports</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={record.id}>
                    <td className="url-table-cell" title={record.url}>
                      <span className="domain-text">
                        {record.url.length > 50 ? `${record.url.substring(0, 50)}...` : record.url}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${record.status === 'safe' ? 'badge-safe' : 'badge-phish'}`}>
                        {record.status}
                      </span>
                    </td>
                    <td>{record.confidence}%</td>
                    <td>
                      <span className={`risk-indicator risk-${record.risk_level.toLowerCase()}`}>
                        {record.risk_level}
                      </span>
                    </td>
                    <td className="timestamp-cell">
                      {new Date(record.scanned_at).toLocaleString()}
                    </td>
                    <td style={{ display: 'flex', justifyContent: 'center' }}>
                      {record.report ? (
                        <button 
                          onClick={() => downloadPDFReport(record)} 
                          className="btn-action-download"
                          title="Download PDF Audit Report"
                        >
                          <Download size={14} />
                          Report
                        </button>
                      ) : (
                        <span className="no-report-badge">N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .dashboard-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .flex-center-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .stat-card-db {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          padding: 1.25rem;
        }

        .card-db-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bg-blue-light { background: rgba(0, 240, 255, 0.05); border: 1px solid rgba(0, 240, 255, 0.1); }
        .bg-safe-light { background: rgba(0, 255, 135, 0.05); border: 1px solid rgba(0, 255, 135, 0.1); }
        .bg-phish-light { background: rgba(255, 0, 85, 0.05); border: 1px solid rgba(255, 0, 85, 0.1); }
        .bg-purple-light { background: rgba(189, 0, 255, 0.05); border: 1px solid rgba(189, 0, 255, 0.1); }

        .card-db-label {
          display: block;
          font-size: 0.75rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .card-db-val {
          display: block;
          font-size: 1.5rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
          margin-top: 0.15rem;
        }

        .history-toolbar-layout {
          display: flex;
          justify-content: space-between;
          gap: 1.5rem;
          margin-bottom: 1rem;
        }

        @media (max-width: 768px) {
          .history-toolbar-layout {
            flex-direction: column;
          }
        }

        .history-search-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          flex-grow: 1;
        }

        .history-search-wrapper .search-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
        }

        .search-input-db {
          padding-left: 2.75rem !important;
          width: 100%;
        }

        .history-filter-wrapper {
          display: flex;
          gap: 1rem;
        }

        @media (max-width: 480px) {
          .history-filter-wrapper {
            flex-direction: column;
          }
        }

        .filter-dropdown {
          min-width: 150px;
          cursor: pointer;
        }

        .url-table-cell {
          max-width: 300px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .domain-text {
          font-weight: 500;
        }

        .timestamp-cell {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .risk-indicator {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        .risk-low { color: var(--color-safe); }
        .risk-medium { color: var(--color-warning); }
        .risk-high { color: var(--color-phish); }

        .btn-action-download {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          background: rgba(0, 240, 255, 0.05);
          color: var(--primary-blue);
          border: 1px solid var(--primary-blue-glow);
          border-radius: 6px;
          padding: 0.35rem 0.75rem;
          font-size: 0.8rem;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          transition: all var(--transition-fast);
        }

        .btn-action-download:hover {
          background: var(--primary-blue);
          color: var(--bg-darker);
          box-shadow: 0 0 10px var(--primary-blue-glow);
        }

        .no-report-badge {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .history-empty-box {
          padding: 4rem 1rem !important;
        }

        .empty-shield-icon {
          color: var(--text-muted);
          margin-bottom: 1rem;
        }

        .custom-spinner {
          border: 3px solid rgba(0, 240, 255, 0.05);
          border-top: 3px solid var(--primary-blue);
          border-radius: 50%;
          width: 32px;
          height: 32px;
          animation: spin 0.8s linear infinite;
          margin: 0 auto;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
