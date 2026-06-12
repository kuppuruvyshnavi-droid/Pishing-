import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, Zap, BarChart2, Key, HelpCircle } from 'lucide-react';

export const Home = () => {
  return (
    <div className="home-page-container">
      {/* Hero Section */}
      <section className="hero-section text-center">
        <div className="badge badge-admin mb-1 pulse-glow-badge">
          <span>SECURE PROTOCOL ACTIVE</span>
        </div>
        <h1 className="hero-title">
          AI-Powered Phishing <br />
          <span className="text-glow-blue">Website Detection System</span>
        </h1>
        <p className="hero-subtitle">
          Phishing attacks compromise millions of credentials daily. PhishGuard AI uses advanced lexical parsing and machine learning algorithms to examine suspicious URLs and deliver high-precision safety verdicts in seconds.
        </p>
        <div className="hero-actions">
          <Link to="/scan" className="btn btn-primary btn-lg">
            <Zap size={18} />
            Scan URL Now
          </Link>
          <a href="#features" className="btn btn-secondary btn-lg">
            Learn More
          </a>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="stats-section mt-2 grid-4">
        <div className="glass-card stat-card">
          <span className="stat-value text-glow-blue">98.4%</span>
          <span className="stat-label">Model Accuracy</span>
        </div>
        <div className="glass-card stat-card">
          <span className="stat-value text-glow-purple">&lt; 1.2s</span>
          <span className="stat-label">Average Audit Time</span>
        </div>
        <div className="glass-card stat-card">
          <span className="stat-value text-glow-safe">100%</span>
          <span className="stat-label">Local Data Privacy</span>
        </div>
        <div className="glass-card stat-card">
          <span className="stat-value text-glow-phish">10+</span>
          <span className="stat-label">Synthesized Heuristics</span>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="features-section mt-2">
        <h2 className="section-title text-center mb-2">Advanced Protection Features</h2>
        <div className="grid-3">
          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper f-blue">
              <Zap size={24} />
            </div>
            <h3>AI Prediction Engine</h3>
            <p>
              Uses a trained Random Forest model to analyze non-linear structural correlations in the URL path and hostname parameters.
            </p>
          </div>

          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper f-purple">
              <BarChart2 size={24} />
            </div>
            <h3>Lexical Feature Auditor</h3>
            <p>
              Extracts 10 crucial lexical markers including URL length, subdomains, IP address overlays, shortening proxies, and redirection indicators.
            </p>
          </div>

          <div className="glass-card feature-card">
            <div className="feature-icon-wrapper f-safe">
              <ShieldCheck size={24} />
            </div>
            <h3>Instant Audit Reports</h3>
            <p>
              Export detailed threat audit summaries as professional PDF records detailing threat scores, risks, and remediation advice.
            </p>
          </div>
        </div>
      </section>

      {/* Info / Explanation Section */}
      <section className="explanation-section mt-2 glass-card">
        <div className="explanation-layout">
          <div className="explanation-text">
            <h2>Understanding the Threat Vector</h2>
            <p className="mt-1">
              Phishing is a social engineering attack where criminals craft deceptive websites mimicking legitimate organizations (like banks, payment gateways, or cloud accounts) to harvest passwords, security tokens, and identity files.
            </p>
            <p className="mt-1">
              PhishGuard AI analyzes structural clues (lexical anomalies) which are extremely difficult for attackers to mask, protecting users *before* they enter any personal credentials.
            </p>
          </div>
          <div className="explanation-visual">
            <div className="security-shield-mesh">
              <div className="shield-ring outer-ring"></div>
              <div className="shield-ring inner-ring"></div>
              <ShieldAlert size={48} className="visual-shield-icon" />
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .home-page-container {
          padding-bottom: 4rem;
        }

        .hero-section {
          padding: 4rem 1rem 2rem 1rem;
          max-width: 900px;
          margin: 0 auto;
        }

        .hero-title {
          font-size: 3rem;
          line-height: 1.15;
          margin-bottom: 1.5rem;
          font-weight: 800;
        }

        @media (max-width: 640px) {
          .hero-title {
            font-size: 2.2rem;
          }
        }

        .text-glow-blue {
          color: var(--primary-blue);
          text-shadow: 0 0 20px rgba(0, 240, 255, 0.3);
        }

        .text-glow-purple {
          color: var(--accent-purple);
          text-shadow: 0 0 20px rgba(189, 0, 255, 0.3);
        }

        .text-glow-safe {
          color: var(--color-safe);
          text-shadow: 0 0 20px rgba(0, 255, 135, 0.3);
        }

        .text-glow-phish {
          color: var(--color-phish);
          text-shadow: 0 0 20px rgba(255, 0, 85, 0.3);
        }

        .hero-subtitle {
          font-size: 1.15rem;
          color: var(--text-secondary);
          max-width: 700px;
          margin: 0 auto 2.5rem auto;
          line-height: 1.6;
        }

        .hero-actions {
          display: flex;
          justify-content: center;
          gap: 1rem;
        }

        @media (max-width: 480px) {
          .hero-actions {
            flex-direction: column;
            align-items: stretch;
          }
        }

        .btn-lg {
          padding: 0.9rem 2rem;
          font-size: 1.1rem;
        }

        .pulse-glow-badge {
          animation: badge-pulse 2s infinite;
        }

        @keyframes badge-pulse {
          0% { box-shadow: 0 0 0 0 rgba(189, 0, 255, 0.4); }
          70% { box-shadow: 0 0 0 6px rgba(189, 0, 255, 0); }
          100% { box-shadow: 0 0 0 0 rgba(189, 0, 255, 0); }
        }

        .stat-card {
          text-align: center;
          padding: 1.5rem;
        }

        .stat-value {
          display: block;
          font-size: 2.25rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.85rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .section-title {
          font-size: 2rem;
          margin-top: 5rem;
        }

        .feature-card {
          text-align: left;
        }

        .feature-icon-wrapper {
          width: 50px;
          height: 50px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.25rem;
        }

        .feature-icon-wrapper.f-blue {
          background: rgba(0, 240, 255, 0.1);
          color: var(--primary-blue);
          border: 1px solid var(--primary-blue-glow);
        }

        .feature-icon-wrapper.f-purple {
          background: rgba(189, 0, 255, 0.1);
          color: var(--accent-purple);
          border: 1px solid var(--accent-purple-glow);
        }

        .feature-icon-wrapper.f-safe {
          background: rgba(0, 255, 135, 0.1);
          color: var(--color-safe);
          border: 1px solid var(--color-safe-glow);
        }

        .feature-card h3 {
          margin-bottom: 0.75rem;
          font-size: 1.2rem;
        }

        .feature-card p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .explanation-layout {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 2rem;
          align-items: center;
        }

        @media (max-width: 768px) {
          .explanation-layout {
            grid-template-columns: 1fr;
            text-align: center;
          }
        }

        .explanation-text p {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.6;
        }

        .explanation-visual {
          display: flex;
          justify-content: center;
        }

        .security-shield-mesh {
          position: relative;
          width: 150px;
          height: 150px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .shield-ring {
          position: absolute;
          border-radius: 50%;
          border: 1.5px dashed rgba(0, 240, 255, 0.2);
        }

        .outer-ring {
          width: 100%;
          height: 100%;
          animation: spin-clockwise 20s linear infinite;
        }

        .inner-ring {
          width: 75%;
          height: 75%;
          border-color: rgba(189, 0, 255, 0.2);
          animation: spin-counter-clockwise 15s linear infinite;
        }

        .visual-shield-icon {
          color: var(--color-phish);
          filter: drop-shadow(0 0 10px var(--color-phish-glow));
          animation: pulse-shield 2.5s infinite ease-in-out;
        }

        @keyframes spin-clockwise {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes spin-counter-clockwise {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }

        @keyframes pulse-shield {
          0% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.1); opacity: 1; filter: drop-shadow(0 0 15px var(--color-phish)); }
          100% { transform: scale(1); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
};

export default Home;
