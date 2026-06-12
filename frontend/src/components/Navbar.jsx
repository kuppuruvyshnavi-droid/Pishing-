import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, LayoutDashboard, BarChart2, LogOut, LogIn, UserPlus, Menu, X, User } from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
  };

  return (
    <nav className="cyber-navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <Shield className="brand-icon" size={24} />
          <span>PHISHGUARD <span className="brand-accent">AI</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className="nav-menu-desktop">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Home
          </NavLink>
          <NavLink to="/scan" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Scan URL
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <LayoutDashboard size={16} />
                Dashboard
              </NavLink>
              <NavLink to="/analytics" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <BarChart2 size={16} />
                Analytics
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                  Admin Panel
                </NavLink>
              )}
            </>
          )}
        </div>

        <div className="nav-actions-desktop">
          {isAuthenticated ? (
            <div className="user-profile-actions">
              <Link to="/profile" className="profile-btn">
                <User size={16} />
                <span>{user?.username}</span>
              </Link>
              <button onClick={handleLogout} className="btn-logout" title="Sign Out">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-secondary btn-sm-padding">
                <LogIn size={16} />
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm-padding">
                <UserPlus size={16} />
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggler */}
        <button className="mobile-menu-toggle" onClick={toggleMenu} aria-label="Toggle menu">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="mobile-nav-dropdown">
          <NavLink to="/" end className="mobile-link" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/scan" className="mobile-link" onClick={closeMenu}>Scan URL</NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className="mobile-link" onClick={closeMenu}>
                Dashboard
              </NavLink>
              <NavLink to="/analytics" className="mobile-link" onClick={closeMenu}>
                Analytics
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" className="mobile-link" onClick={closeMenu}>
                  Admin Panel
                </NavLink>
              )}
              <div className="mobile-divider"></div>
              <NavLink to="/profile" className="mobile-link profile-mob" onClick={closeMenu}>
                <User size={16} /> Profile ({user?.username})
              </NavLink>
              <button onClick={handleLogout} className="mobile-logout-btn">
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <div className="mobile-divider"></div>
              <Link to="/login" className="mobile-link mobile-auth-btn" onClick={closeMenu}>
                <LogIn size={16} /> Login
              </Link>
              <Link to="/register" className="mobile-link mobile-auth-btn-primary" onClick={closeMenu}>
                <UserPlus size={16} /> Register
              </Link>
            </>
          )}
        </div>
      )}

      {/* Inline styling specifically for navbar parameters */}
      <style>{`
        .cyber-navbar {
          height: var(--header-height);
          background: rgba(6, 9, 19, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 100;
        }

        .navbar-container {
          max-width: var(--max-width);
          height: 100%;
          margin: 0 auto;
          padding: 0 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
          color: var(--text-primary);
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.25rem;
          letter-spacing: 0.05em;
        }

        .brand-icon {
          color: var(--primary-blue);
          filter: drop-shadow(0 0 5px var(--primary-blue-glow));
        }

        .brand-accent {
          color: var(--accent-purple);
        }

        .nav-menu-desktop {
          display: flex;
          gap: 1.5rem;
          align-items: center;
        }

        @media (max-width: 768px) {
          .nav-menu-desktop, .nav-actions-desktop {
            display: none;
          }
        }

        .nav-link {
          color: var(--text-secondary);
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.5rem 0.75rem;
          border-radius: 6px;
          transition: all var(--transition-fast);
        }

        .nav-link:hover {
          color: var(--primary-blue);
          background: rgba(0, 240, 255, 0.05);
        }

        .nav-link.active {
          color: var(--primary-blue);
          border-bottom: 2px solid var(--primary-blue);
          border-radius: 0;
          background: transparent;
        }

        .nav-actions-desktop {
          display: flex;
          align-items: center;
        }

        .auth-buttons {
          display: flex;
          gap: 0.75rem;
        }

        .btn-sm-padding {
          padding: 0.5rem 1rem !important;
          font-size: 0.9rem !important;
        }

        .user-profile-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .profile-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          text-decoration: none;
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          padding: 0.5rem 0.85rem;
          border-radius: 8px;
          font-size: 0.9rem;
          transition: all var(--transition-fast);
        }

        .profile-btn:hover {
          border-color: var(--primary-blue);
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.1);
        }

        .btn-logout {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }

        .btn-logout:hover {
          color: var(--color-phish);
          background: rgba(255, 0, 85, 0.05);
        }

        .mobile-menu-toggle {
          display: none;
          background: transparent;
          border: none;
          color: var(--text-primary);
          cursor: pointer;
          padding: 0.5rem;
        }

        @media (max-width: 768px) {
          .mobile-menu-toggle {
            display: block;
          }
        }

        .mobile-nav-dropdown {
          position: absolute;
          top: var(--header-height);
          left: 0;
          width: 100%;
          background: var(--bg-darker);
          border-bottom: 1px solid var(--border-color);
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          z-index: 99;
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.5);
          animation: slideDown 0.2s ease-out;
        }

        @keyframes slideDown {
          from { transform: translateY(-10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .mobile-link {
          color: var(--text-secondary);
          text-decoration: none;
          font-size: 1.1rem;
          padding: 0.5rem 0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .mobile-link:hover, .mobile-link.active {
          color: var(--primary-blue);
        }

        .mobile-divider {
          height: 1px;
          background: var(--border-color);
          margin: 0.5rem 0;
        }

        .mobile-auth-btn {
          justify-content: center;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 0.75rem !important;
        }

        .mobile-auth-btn-primary {
          justify-content: center;
          background: linear-gradient(135deg, var(--primary-blue), #00a8ff);
          color: var(--bg-darker);
          border-radius: 8px;
          font-weight: 600;
          padding: 0.75rem !important;
        }

        .mobile-logout-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: rgba(255, 0, 85, 0.1);
          color: var(--color-phish);
          border: 1px solid var(--color-phish-glow);
          border-radius: 8px;
          padding: 0.75rem;
          cursor: pointer;
          font-size: 1rem;
        }

        .profile-mob {
          color: var(--text-primary);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
