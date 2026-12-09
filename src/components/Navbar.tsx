import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  IconCalendar,
  IconClose,
  IconCourt,
  IconDashboard,
  IconGlobe,
  IconLogout,
  IconMenu,
  IconRacket,
} from './Icons';

function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  if (!isAuthenticated) return null;

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', Icon: IconDashboard },
    { path: '/courts', label: 'Canchas', Icon: IconCourt },
    { path: '/reservations', label: 'Reservas', Icon: IconCalendar },
    { path: '/events', label: 'Eventos', Icon: IconGlobe },
  ];

  const initials = getInitials(user?.name);
  const roleLabel = user?.role === 'admin' ? 'Admin' : 'Usuario';

  return (
    <nav className="navbar" role="navigation" aria-label="Navegación principal">
      <div className="navbar-brand">
        <Link to="/dashboard" className="navbar-logo">
          <IconRacket size={22} />
          PadelCourt
        </Link>
      </div>

      <button
        type="button"
        className="navbar-burger"
        aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={menuOpen}
        aria-controls="main-nav-menu"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        {menuOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
      </button>

      <div id="main-nav-menu" className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
        {navItems.map(({ path, label, Icon }) => (
          <Link
            key={path}
            to={path}
            className={`nav-link ${isActive(path) ? 'active' : ''}`}
            aria-current={isActive(path) ? 'page' : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}

        <div className="navbar-mobile-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="user-avatar" aria-hidden="true">{initials}</span>
            <div className="navbar-user-meta">
              <span className="user-name">{user?.name}</span>
              <span className={`role-badge ${user?.role}`}>{roleLabel}</span>
            </div>
          </div>
          <button type="button" className="btn-logout" onClick={handleLogout} aria-label="Cerrar sesión">
            <IconLogout size={15} />
            Salir
          </button>
        </div>
      </div>

      <div className="navbar-user">
        <span className="user-avatar" aria-hidden="true">{initials}</span>
        <div className="navbar-user-meta">
          <span className="user-name">{user?.name}</span>
        </div>
        <span className={`role-badge ${user?.role}`}>{roleLabel}</span>
        <button type="button" className="btn-logout" onClick={handleLogout} aria-label="Cerrar sesión">
          <IconLogout size={15} />
          Salir
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
