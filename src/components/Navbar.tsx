import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const IconRacket = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="7"/>
    <line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="7" y1="10" x2="13" y2="10"/>
    <line x1="10" y1="7" x2="10" y2="13"/>
  </svg>
);

const IconMenu = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  if (!isAuthenticated) return null;

  return (
    <nav className="navbar" role="navigation" aria-label="Navegación principal">
      <div className="navbar-brand">
        <Link to="/dashboard" className="navbar-logo">
          <IconRacket />
          PadelCourt
        </Link>
      </div>

      <button
        className="navbar-burger"
        aria-label="Abrir menú"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <IconMenu />
      </button>

      <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
        <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
          Dashboard
        </Link>
        <Link to="/courts" className={`nav-link ${isActive('/courts') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
          Canchas
        </Link>
        <Link to="/reservations" className={`nav-link ${isActive('/reservations') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
          Reservas
        </Link>
        <Link to="/events" className={`nav-link ${isActive('/events') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
          Eventos
        </Link>
      </div>

      <div className="navbar-user">
        <span className={`role-badge ${user?.role}`}>{user?.role === 'admin' ? 'Admin' : 'Usuario'}</span>
        <span className="user-name">{user?.name}</span>
        <button className="btn-logout" onClick={handleLogout} aria-label="Cerrar sesión">
          Salir
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
