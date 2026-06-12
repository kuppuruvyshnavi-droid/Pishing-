import React, { useState, useEffect } from 'react';
import Loader from '../components/Loader';
import api from '../utils/api';
import { jsPDF } from 'jspdf';
import { ShieldCheck, ShieldAlert, AlertTriangle, Download, ArrowRight, HelpCircle, Check, X } from 'lucide-react';

export const Scanner = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [aiActive, setAiActive] = useState(false);

  useEffect(() => {
    const checkConfig = async () => {
      try {
        const data = await api.get('/api/config');
        setAiActive(data.is_ai_available);
      } catch (err) {
        console.error('Failed to load application config.', err);
      }
    };
    checkConfig();
  }, []);

  const handleScan = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!url) {
      setError('Please provide a URL to audit.');
      return;
    }

    // Basic URL regex/structure check
    const formatUrl = url.trim();
    
    setLoading(true);
    try {
      const data = await api.post('/api/scan', { url: formatUrl });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Threat scan failed. Check connections and try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDFReport = () => {
    if (!result) return;
    
    const { scan, report, features } = result;
    const doc = new jsPDF();
    const timestamp = new Date(scan.scanned_at).toLocaleString();

    // Themed Colors
    const colorBg = '#060913';
    const colorPrimary = '#00f0ff';
    const colorWhite = '#ffffff';
    const colorTextSec = '#94a3b8';
    
    // Page Header / Border
    doc.setFillColor(6, 9, 19); // Deep dark space background headers
    doc.rect(0, 0, 210, 40, 'F');
    
    // Brand title
    doc.setTextColor(0, 240, 255); // primary-blue
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('PHISHGUARD AI', 15, 25);
    
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('SECURITY AUDIT REPORT', 15, 32);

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
    doc.text(scan.url, 45, 63);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(`Scanned On:`, 15, 70);
    doc.setTextColor(0, 0, 0);
    doc.text(timestamp, 45, 70);

    // Divider
    doc.setDrawColor(220, 220, 220);
    doc.line(15, 75, 195, 75);

    // Threat Verdict Summary Box
    doc.setFillColor(245, 247, 250);
    doc.rect(15, 80, 180, 35, 'F');
    
    // Set text based on verdict
    const isSafe = scan.status === 'safe';
    const verdictColor = isSafe ? [0, 200, 100] : [255, 0, 85];
    
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(80, 80, 80);
    doc.text('VERDICT:', 20, 90);
    
    doc.setFontSize(18);
    doc.setTextColor(verdictColor[0], verdictColor[1], verdictColor[2]);
    doc.text(scan.status.toUpperCase(), 45, 91);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(`AI Confidence:`, 20, 98);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(`${scan.confidence}%`, 48, 98);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(`Risk Severity:`, 20, 105);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(scan.risk_level === 'High' ? 255 : 0, scan.risk_level === 'Low' ? 150 : 0, 0);
    doc.text(scan.risk_level, 48, 105);

    let currentY = 125;

    // AI Deep Analysis (if present)
    if (result.explanation) {
      doc.setTextColor(6, 9, 19);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('AI Threat Verdict Analysis', 15, currentY);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      
      const explanationLines = doc.splitTextToSize(result.explanation, 175);
      doc.text(explanationLines, 15, currentY + 8);
      
      currentY += 15 + (explanationLines.length * 5);
    }

    // Check if we need to add a page break before starting diagnostics
    if (currentY > 190) {
      doc.addPage();
      currentY = 25;
    }

    // Heuristics Checked Table
    doc.setTextColor(6, 9, 19);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Lexical & Structural Diagnostics', 15, currentY);

    currentY += 5;
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.setFillColor(230, 235, 240);
    doc.rect(15, currentY, 180, 8, 'F');
    doc.setTextColor(0, 0, 0);
    doc.text('Diagnostic Metric', 20, currentY + 5);
    doc.text('Value Evaluated', 120, currentY + 5);
    doc.text('Indicator State', 160, currentY + 5);

    doc.setFont('Helvetica', 'normal');
    currentY += 13;
    const mapping = {
      'url_length': 'URL String Length',
      'having_ip_address': 'Contains IPv4/IPv6 Domain',
      'shortening_service': 'Uses URL Shortening Service',
      'having_at_symbol': 'Contains @ Symbol Redirect',
      'double_slash_redirecting': 'Contains Double Slash Redirect',
      'prefix_suffix': 'Domain Prefixes/Suffixes (Hyphen)',
      'sub_domains': 'Subdomains Count Dot Pattern',
      'ssl_final_state': 'SSL Handshake Security (HTTPS)',
      'https_token': 'Contains Https Token In Domain',
      'url_depth': 'URL Path Directory Depth'
    };

    Object.entries(features).forEach(([k, val]) => {
      const label = mapping[k] || k;
      doc.text(label, 20, currentY);
      
      let valText = val.toString();
      let indicator = 'NEUTRAL';
      doc.setTextColor(100, 100, 100);
      
      if (k === 'url_depth') {
        valText = `${val} Slashes`;
        indicator = val > 3 ? 'SUSPICIOUS' : 'SAFE';
        doc.setTextColor(val > 3 ? 230 : 0, val > 3 ? 120 : 150, 0);
      } else if (val === 1) {
        valText = k === 'ssl_final_state' ? 'HTTPS Enabled' : 'No Threat Indicator';
        indicator = 'SAFE';
        doc.setTextColor(0, 180, 80);
      } else if (val === 0) {
        valText = 'Suspicious Length';
        indicator = 'WARNING';
        doc.setTextColor(230, 120, 0);
      } else if (val === -1) {
        valText = k === 'ssl_final_state' ? 'HTTP Only (Insecure)' : 'Threat Pattern Identified';
        indicator = 'MALICIOUS';
        doc.setTextColor(255, 0, 85);
      }
      
      doc.text(valText, 120, currentY);
      doc.text(indicator, 160, currentY);
      doc.setTextColor(0, 0, 0); // reset
      
      // small divider line
      doc.setDrawColor(240, 240, 240);
      doc.line(15, currentY + 2, 195, currentY + 2);
      
      currentY += 8;
    });

    // Check if we need to add a page break before starting recommendations
    if (currentY > 220) {
      doc.addPage();
      currentY = 25;
    } else {
      currentY += 10;
    }

    // Recommendations Page / Section
    doc.setTextColor(6, 9, 19);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Incident Mitigation Recommendations', 15, currentY);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    
    let recY = currentY + 8;
    const recs = report.recommendations.split('\n');
    recs.forEach(rec => {
      if (rec.trim()) {
        const cleanRec = rec.replace(/^-\s*/, '');
        // Wrap text to fit page width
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

    doc.save(`PhishGuard_Report_${scan.id}.pdf`);
  };

  return (
    <div className="scanner-container">
      <div className="scanner-header text-center mb-2">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          {aiActive ? (
            <div className="ai-status-badge active">
              <span className="pulse-dot"></span>
              AI Threat Guard: Active (Gemini 2.5)
            </div>
          ) : (
            <div className="ai-status-badge fallback">
              <span className="static-dot"></span>
              AI Threat Guard: Local ML Fallback (Set GEMINI_API_KEY in .env to enable AI)
            </div>
          )}
        </div>
        <h2>Threat Scanner Terminal</h2>
        <p className="scanner-subtitle">
          Feed any suspicious URL into the neural network to analyze security integrity
        </p>
      </div>

      <div className="scan-area">
        <div className="scan-box-container glass-card">
          <form onSubmit={handleScan} className="scanner-input-wrapper">
            <input 
              type="text" 
              className="input-cyber flex-grow"
              placeholder="e.g. http://paypal-security-alert-verification.com/login"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
            />
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              Analyze Link
              <ArrowRight size={18} />
            </button>
          </form>

          {error && (
            <div className="alert-banner alert-danger mt-1">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Loading Radar Sweep */}
        {loading && <Loader />}

        {/* Result Card Grid */}
        {result && (
          <div className="scan-results-container mt-2">
            <div className={`glass-card result-summary-card ${result.scan.status === 'safe' ? 'border-safe' : 'border-phish'}`}>
              <div className="result-card-header">
                {result.scan.status === 'safe' ? (
                  <div className="verdict-icon-container v-safe">
                    <ShieldCheck size={36} />
                  </div>
                ) : (
                  <div className="verdict-icon-container v-phish">
                    <ShieldAlert size={36} />
                  </div>
                )}
                
                <div>
                  <span className="results-label">URL SECURITY STANDING</span>
                  <h3>
                    VERDICT: <span className={result.scan.status === 'safe' ? 'text-safe' : 'text-phish'}>
                      {result.scan.status.toUpperCase()}
                    </span>
                  </h3>
                </div>
              </div>

              <div className="result-scores-grid mt-2">
                <div className="score-widget">
                  <span className="score-widget-label">Model Confidence</span>
                  <div className="score-circle-container mt-1">
                    <svg className="score-circle-svg" width="100" height="100">
                      <circle className="score-circle-bg" cx="50" cy="50" r="40" />
                      <circle 
                        className="score-circle-bar" 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        stroke={result.scan.status === 'safe' ? 'var(--color-safe)' : 'var(--color-phish)'}
                        strokeDasharray={2 * Math.PI * 40}
                        strokeDashoffset={2 * Math.PI * 40 * (1 - result.scan.confidence / 100)}
                      />
                    </svg>
                    <div className="score-circle-text">{Math.round(result.scan.confidence)}%</div>
                  </div>
                </div>

                <div className="score-widget">
                  <span className="score-widget-label">Threat Severity</span>
                  <div className="severity-banner mt-1 text-center">
                    <span className={`severity-text ${result.scan.risk_level.toLowerCase()}-risk`}>
                      {result.scan.risk_level} Risk
                    </span>
                  </div>
                  <p className="severity-explainer mt-1">
                    {result.report.summary}
                  </p>
                </div>
              </div>

              <div className="recommendations-box mt-2">
                <h4>Safety Mitigations</h4>
                <div className="recommendations-list mt-1">
                  {result.report.recommendations.split('\n').map((rec, idx) => {
                    if (!rec.trim()) return null;
                    return (
                      <div key={idx} className="recommendation-item">
                        <Check size={14} className="text-safe" style={{ marginTop: '3px', flexShrink: 0 }} />
                        <span>{rec.replace(/^-\s*/, '')}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="results-actions mt-2 text-center">
                <button onClick={downloadPDFReport} className="btn btn-secondary">
                  <Download size={16} />
                  Download Threat Audit PDF
                </button>
              </div>
            </div>

            {result.explanation && (
              <div className="glass-card explanation-card mt-2">
                <div className="explanation-header">
                  <span className="explanation-badge">AI DEEP ANALYSIS</span>
                  <h3>Neural Verdict Analysis</h3>
                </div>
                <p className="explanation-text mt-1">{result.explanation}</p>
              </div>
            )}

            {/* Diagnostic Parameters Grid */}
            <div className="glass-card diagnostics-card mt-2">
              <h3>Diagnostic Structural Analytics</h3>
              <p className="diagnostics-sub">Heuristics extracted from target URL structure</p>
              
              <div className="diagnostics-grid mt-1">
                {Object.entries(result.features).map(([key, val]) => {
                  const mapping = {
                    'url_length': 'URL Length Checks',
                    'having_ip_address': 'Contains IP Domain',
                    'shortening_service': 'Uses Link Shortener',
                    'having_at_symbol': 'Contains @ Split',
                    'double_slash_redirecting': 'Double Slash Redirect',
                    'prefix_suffix': 'Domain Separators (Hyphen)',
                    'sub_domains': 'Subdomains Dots Pattern',
                    'ssl_final_state': 'SSL Validation (HTTPS)',
                    'https_token': 'Contains Https Token',
                    'url_depth': 'Path Depth Slashes'
                  };
                  
                  let badgeClass = 'tag-warning';
                  let statusLabel = 'Warning';
                  
                  if (key === 'url_depth') {
                    statusLabel = `${val} Slashes`;
                    badgeClass = val > 3 ? 'tag-warning' : 'tag-safe';
                  } else if (val === 1) {
                    statusLabel = key === 'ssl_final_state' ? 'HTTPS Ok' : 'Safe';
                    badgeClass = 'tag-safe';
                  } else if (val === 0) {
                    statusLabel = 'Neutral';
                    badgeClass = 'tag-neutral';
                  } else if (val === -1) {
                    statusLabel = key === 'ssl_final_state' ? 'Insecure HTTP' : 'Alert';
                    badgeClass = 'tag-danger';
                  }

                  return (
                    <div key={key} className="diagnostic-row">
                      <span className="diagnostic-key">{mapping[key] || key}</span>
                      <span className={`diagnostic-status-tag ${badgeClass}`}>
                        {statusLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .scanner-container {
          padding-bottom: 4rem;
        }

        .flex-grow {
          flex: 1;
        }

        .border-safe {
          border-color: var(--color-safe-glow) !important;
          box-shadow: 0 10px 30px -10px rgba(0, 255, 135, 0.15) !important;
        }

        .border-safe::before {
          background: linear-gradient(90deg, transparent, var(--color-safe), transparent) !important;
        }

        .border-phish {
          border-color: var(--color-phish-glow) !important;
          box-shadow: 0 10px 30px -10px rgba(255, 0, 85, 0.15) !important;
        }

        .border-phish::before {
          background: linear-gradient(90deg, transparent, var(--color-phish), transparent) !important;
        }

        .result-card-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 1.25rem;
        }

        .verdict-icon-container {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .verdict-icon-container.v-safe {
          background: rgba(0, 255, 135, 0.1);
          color: var(--color-safe);
          border: 1px solid var(--color-safe-glow);
        }

        .verdict-icon-container.v-phish {
          background: rgba(255, 0, 85, 0.1);
          color: var(--color-phish);
          border: 1px solid var(--color-phish-glow);
        }

        .results-label {
          font-family: 'Outfit', sans-serif;
          font-size: 0.75rem;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }

        .text-safe { color: var(--color-safe); }
        .text-phish { color: var(--color-phish); }

        .result-scores-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          align-items: center;
        }

        @media (max-width: 550px) {
          .result-scores-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        .score-widget {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(6, 9, 19, 0.4);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 1.5rem;
          height: 100%;
          justify-content: center;
        }

        .score-widget-label {
          font-family: 'Outfit', sans-serif;
          font-size: 0.85rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .severity-banner {
          background: rgba(6, 9, 19, 0.8);
          border: 1px solid var(--border-color);
          padding: 0.5rem 1.5rem;
          border-radius: 100px;
        }

        .severity-text {
          font-weight: 700;
          font-family: 'Outfit', sans-serif;
          text-transform: uppercase;
          font-size: 0.95rem;
        }

        .severity-text.low-risk { color: var(--color-safe); }
        .severity-text.medium-risk { color: var(--color-warning); }
        .severity-text.high-risk { color: var(--color-phish); }

        .severity-explainer {
          font-size: 0.85rem;
          color: var(--text-secondary);
          text-align: center;
          line-height: 1.4;
        }

        .score-circle-svg {
          transform: rotate(-90deg);
        }

        .score-circle-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.03);
          stroke-width: 6;
        }

        .score-circle-bar {
          fill: none;
          stroke-width: 6;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.8s ease-in-out;
        }

        .score-circle-container {
          position: relative;
          width: 100px;
          height: 100px;
        }

        .score-circle-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-family: 'Outfit', sans-serif;
          font-size: 1.5rem;
          font-weight: 700;
        }

        .diagnostics-card h3 {
          font-size: 1.25rem;
        }

        .diagnostics-sub {
          color: var(--text-secondary);
          font-size: 0.85rem;
          margin-bottom: 1rem;
        }

        .diagnostics-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        @media (max-width: 640px) {
          .diagnostics-grid {
            grid-template-columns: 1fr;
          }
        }

        .diagnostic-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 1rem;
          background: rgba(6, 9, 19, 0.4);
          border: 1px solid var(--border-color);
          border-radius: 8px;
        }

        .diagnostic-key {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .diagnostic-status-tag {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
        }

        .tag-safe {
          background: rgba(0, 255, 135, 0.1);
          color: var(--color-safe);
        }

        .tag-neutral {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
        }

        .tag-warning {
          background: rgba(255, 184, 0, 0.1);
          color: var(--color-warning);
        }

        .tag-danger {
          background: rgba(255, 0, 85, 0.1);
          color: var(--color-phish);
        }

        .ai-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 1rem;
          border-radius: 100px;
          font-size: 0.8rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }

        .ai-status-badge.active {
          background: rgba(0, 240, 255, 0.08);
          color: var(--primary-blue);
          border: 1px solid rgba(0, 240, 255, 0.25);
          box-shadow: 0 0 15px rgba(0, 240, 255, 0.15);
        }

        .ai-status-badge.fallback {
          background: rgba(255, 184, 0, 0.08);
          color: var(--color-warning);
          border: 1px solid rgba(255, 184, 0, 0.25);
        }

        .pulse-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--primary-blue);
          box-shadow: 0 0 8px var(--primary-blue);
          animation: pulse 1.5s infinite alternate;
        }

        .static-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--color-warning);
        }

        @keyframes pulse {
          0% { transform: scale(0.9); opacity: 0.6; }
          100% { transform: scale(1.2); opacity: 1; }
        }

        .explanation-card {
          border-color: rgba(0, 240, 255, 0.15) !important;
          background: linear-gradient(135deg, rgba(6, 9, 19, 0.6) 0%, rgba(6, 9, 19, 0.4) 100%) !important;
        }

        .explanation-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.75rem;
        }

        .explanation-badge {
          font-size: 0.7rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
          color: var(--primary-blue);
          background: rgba(0, 240, 255, 0.1);
          padding: 0.2rem 0.6rem;
          border-radius: 4px;
          border: 1px solid rgba(0, 240, 255, 0.2);
        }

        .explanation-text {
          font-size: 0.95rem;
          line-height: 1.6;
          color: var(--text-secondary);
          white-space: pre-line;
        }
      `}</style>
    </div>
  );
};

export default Scanner;
