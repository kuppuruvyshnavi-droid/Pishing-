import React, { useState, useEffect } from 'react';

const ANALYSIS_STEPS = [
  "Resolving target domain coordinates...",
  "Extracting URL lexical parameters...",
  "Analyzing subdomain directory depth...",
  "Querying internal threat blacklists...",
  "Evaluating SSL certification status...",
  "Injecting feature vectors to ML Model...",
  "Compiling predictive safety metrics..."
];

export const Loader = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % ANALYSIS_STEPS.length);
    }, 900);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="loader-overlay-container">
      <div className="radar-container">
        <div className="radar-sweep"></div>
        <div className="radar-circle c-1"></div>
        <div className="radar-circle c-2"></div>
        <div className="radar-circle c-3"></div>
        <div className="radar-circle c-4"></div>
        <div className="radar-crosshair-h"></div>
        <div className="radar-crosshair-v"></div>
        <div className="radar-ping ping-1"></div>
        <div className="radar-ping ping-2"></div>
        <div className="radar-ping ping-3"></div>
      </div>
      <div className="loader-scanning-log">
        <div className="pulse-light pulse-blue"></div>
        <span className="scanning-step-text">{ANALYSIS_STEPS[currentStep]}</span>
      </div>

      <style>{`
        .loader-overlay-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          margin: 1.5rem 0;
        }

        .loader-scanning-log {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-family: 'Outfit', sans-serif;
          font-size: 0.95rem;
          color: var(--primary-blue);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          background: rgba(0, 240, 255, 0.03);
          border: 1px solid rgba(0, 240, 255, 0.08);
          padding: 0.75rem 1.5rem;
          border-radius: 100px;
          box-shadow: 0 0 15px rgba(0, 240, 255, 0.03);
          min-width: 320px;
          justify-content: center;
          animation: scanlog-pulse 1.8s infinite ease-in-out;
        }

        .scanning-step-text {
          font-weight: 500;
          text-shadow: 0 0 8px rgba(0, 240, 255, 0.2);
        }

        @keyframes scanlog-pulse {
          0% { opacity: 0.7; }
          50% { opacity: 1; border-color: rgba(0, 240, 255, 0.2); }
          100% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
};

export default Loader;
