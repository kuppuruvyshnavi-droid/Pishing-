import React from 'react';
import { Shield, Mail, Phone, Globe } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="cyber-footer">
      <div className="footer-container">
        <div className="footer-brand-section">
          <div className="footer-logo">
            <Shield className="footer-logo-icon" size={20} />
            <span>PHISHGUARD <span className="brand-accent">AI</span></span>
          </div>
          <p className="footer-description">
            Safeguarding digital identities with real-time, AI-driven predictive security audits. Detection, classification, and mitigation of modern phishing vectors.
          </p>
        </div>

        <div className="footer-links-section">
          <h4>Security Standards</h4>
          <ul>
            <li>OAuth 2.0 Auth</li>
            <li>RandomForest ML Model</li>
            <li>Lexical Heuristics</li>
            <li>Audited Logging</li>
          </ul>
        </div>

        <div className="footer-contact-section">
          <h4>Support & Contact</h4>
          <div className="contact-item">
            <Mail size={14} className="contact-icon" />
            <span>support@phishguard.ai</span>
          </div>
          <div className="contact-item">
            <Phone size={14} className="contact-icon" />
            <span>+1 (800) SECURE-IP</span>
          </div>
          <div className="contact-item">
            <Globe size={14} className="contact-icon" />
            <span>www.phishguard.ai</span>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} PhishGuard AI. Designed for Advanced Threat Mitigations. All Rights Reserved.</p>
      </div>

      <style>{`
        .cyber-footer {
          background: #060913;
          border-top: 1px solid var(--border-color);
          padding: 3rem 1.5rem 1.5rem 1.5rem;
          color: var(--text-secondary);
          z-index: 10;
        }

        .footer-container {
          max-width: var(--max-width);
          margin: 0 auto;
          display: grid;
          grid-template-columns: 2fr 1fr 1.5fr;
          gap: 3rem;
          margin-bottom: 2.5rem;
        }

        @media (max-width: 768px) {
          .footer-container {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 1rem;
          font-size: 1.1rem;
          letter-spacing: 0.05em;
        }

        .footer-logo-icon {
          color: var(--primary-blue);
        }

        .footer-description {
          font-size: 0.875rem;
          line-height: 1.6;
          max-width: 400px;
        }

        .footer-links-section h4, .footer-contact-section h4 {
          color: var(--text-primary);
          font-family: 'Outfit', sans-serif;
          font-size: 0.95rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 1.25rem;
        }

        .footer-links-section ul {
          list-style: none;
        }

        .footer-links-section li {
          font-size: 0.875rem;
          margin-bottom: 0.5rem;
        }

        .contact-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          margin-bottom: 0.75rem;
        }

        .contact-icon {
          color: var(--primary-blue);
        }

        .footer-bottom {
          max-width: var(--max-width);
          margin: 0 auto;
          border-top: 1px solid rgba(255, 255, 255, 0.03);
          padding-top: 1.5rem;
          text-align: center;
          font-size: 0.75rem;
          color: var(--text-muted);
        }
      `}</style>
    </footer>
  );
};

export default Footer;
