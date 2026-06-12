import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import { useAuth } from '../context/AuthContext';
import { courtsService, reservationsService } from '../services';
import type { Court, Reservation } from '../interfaces';

const IconCourt = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <line x1="12" y1="3" x2="12" y2="21"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
  </svg>
);

const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const IconCalendar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const IconCoin = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

const IconGlobe = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [courts, setCourts] = useState<Court[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  useEffect(() => {
    courtsService.getAll().then(setCourts);
    reservationsService.getAll().then(setReservations);
  }, []);

  const stats = [
    { label: 'Canchas totales', value: courts.length, Icon: IconCourt, color: 'blue' },
    { label: 'Disponibles', value: courts.filter((c) => c.available).length, Icon: IconCheck, color: 'green' },
    { label: 'Reservas activas', value: reservations.filter((r) => r.status !== 'cancelled').length, Icon: IconCalendar, color: 'orange' },
    { label: 'Ingresos (Bs.)', value: reservations.reduce((sum, r) => sum + r.totalPrice, 0), Icon: IconCoin, color: 'purple' },
  ];

  return (
    <>
      <SEOHead title="Dashboard" description="Panel de control del sistema PadelCourt." />
      <Navbar />

      <main className="page-content" aria-labelledby="dashboard-title">
        <div className="page-header">
          <h1 id="dashboard-title">Bienvenido, {user?.name}</h1>
          <span className={`role-badge ${user?.role}`}>
            {user?.role === 'admin' ? 'Administrador' : 'Usuario'}
          </span>
        </div>

        <section aria-label="Estadísticas generales">
          <div className="stats-grid">
            {stats.map((s) => (
              <article key={s.label} className={`stat-card stat-${s.color}`}>
                <div className="stat-icon" aria-hidden="true">
                  <s.Icon />
                </div>
                <div>
                  <p className="stat-value">{s.value}</p>
                  <p className="stat-label">{s.label}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="quick-actions" aria-labelledby="actions-title">
          <h2 id="actions-title">Acciones rápidas</h2>
          <div className="actions-grid">
            <Link to="/courts" className="action-card">
              <IconCourt />
              <span>Gestionar Canchas</span>
            </Link>
            <Link to="/reservations" className="action-card">
              <IconCalendar />
              <span>Ver Reservas</span>
            </Link>
            <Link to="/events" className="action-card">
              <IconGlobe />
              <span>Eventos Deportivos</span>
            </Link>
          </div>
        </section>

        {reservations.length > 0 && (
          <section aria-labelledby="recent-title">
            <h2 id="recent-title">Reservas recientes</h2>
            <div className="table-responsive">
              <table aria-label="Tabla de reservas recientes">
                <thead>
                  <tr>
                    <th scope="col">Cancha</th>
                    <th scope="col">Usuario</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Hora</th>
                    <th scope="col">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.slice(-5).reverse().map((r) => (
                    <tr key={r.id}>
                      <td>{r.courtName}</td>
                      <td>{r.userName}</td>
                      <td>{r.date}</td>
                      <td>{r.startTime} - {r.endTime}</td>
                      <td>
                        <span className={`status-badge ${r.status}`}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </>
  );
};

export default DashboardPage;
