import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import { useAuth } from '../context/AuthContext';
import { courtsService, reservationsService } from '../services';
import type { Court, Reservation } from '../interfaces';
import {
  RESERVATION_STATUS_LABELS,
  formatDisplayDate,
  getLocalTodayISO,
} from '../utils/reservations';
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconCoin,
  IconCourt,
  IconGlobe,
  IconPlus,
} from '../components/Icons';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [courts, setCourts] = useState<Court[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  useEffect(() => {
    courtsService.getAll().then(setCourts);
    reservationsService.getAll().then(setReservations);
  }, []);

  const todayISO = getLocalTodayISO();
  const formattedToday = new Intl.DateTimeFormat('es-BO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const visibleReservations = isAdmin
    ? reservations
    : reservations.filter((r) => r.userId === user?.id);

  const activeReservations = visibleReservations.filter((r) => r.status !== 'cancelled');
  const todayReservations = activeReservations.filter((r) => r.date === todayISO);
  const availableCourtsCount = courts.filter((c) => c.available).length;
  const availabilityPct =
    courts.length > 0 ? Math.round((availableCourtsCount / courts.length) * 100) : 0;
  const totalAmount = activeReservations.reduce((sum, r) => sum + r.totalPrice, 0);

  const stats = [
    {
      label: 'Canchas totales',
      value: courts.length,
      sub: `${courts.length - availableCourtsCount} en mantenimiento`,
      Icon: IconCourt,
      color: 'blue',
    },
    {
      label: 'Disponibles ahora',
      value: availableCourtsCount,
      sub: `${availabilityPct}% operativas para reserva`,
      progress: availabilityPct,
      Icon: IconCheck,
      color: 'green',
    },
    {
      label: isAdmin ? 'Reservas activas' : 'Mis reservas activas',
      value: activeReservations.length,
      sub:
        todayReservations.length > 0
          ? `${todayReservations.length} programada${todayReservations.length > 1 ? 's' : ''} para hoy`
          : 'Sin reservas para hoy',
      Icon: IconCalendar,
      color: 'orange',
    },
    {
      label: isAdmin ? 'Ingresos activos (Bs.)' : 'Total gastado (Bs.)',
      value: totalAmount.toFixed(2),
      sub: `${visibleReservations.length - activeReservations.length} cancelada(s) excluidas`,
      Icon: IconCoin,
      color: 'purple',
    },
  ];

  return (
    <>
      <SEOHead title="Dashboard" description="Panel de control del sistema PadelCourt." />
      <Navbar />

      <main className="page-content" aria-labelledby="dashboard-title">
        <div className="page-header">
          <div className="page-header-copy">
            <span className="page-eyebrow">{formattedToday}</span>
            <h1 id="dashboard-title">
              {getGreeting()}, {user?.name}
            </h1>
            <p className="page-subtitle">
              {isAdmin
                ? 'Resumen general de pistas, ocupación y actividad del club.'
                : 'Consulta la disponibilidad de pistas y administra tus próximos partidos.'}
            </p>
          </div>

          <div className="page-header-actions">
            <span className={`role-badge ${user?.role}`}>
              {isAdmin ? 'Administrador' : 'Usuario'}
            </span>
            <Link to="/reservations" className="btn-primary">
              <IconPlus size={15} />
              Nueva Reserva
            </Link>
          </div>
        </div>

        <section aria-label="Estadísticas generales">
          <div className="stats-grid">
            {stats.map((s) => (
              <article key={s.label} className={`stat-card stat-${s.color}`}>
                <div className="stat-card-top">
                  <div className="stat-icon" aria-hidden="true">
                    <s.Icon size={20} />
                  </div>
                  <div>
                    <p className="stat-value">{s.value}</p>
                    <p className="stat-label">{s.label}</p>
                  </div>
                </div>
                {typeof s.progress === 'number' && (
                  <div className="stat-progress" aria-hidden="true">
                    <div className="stat-progress-bar" style={{ width: `${s.progress}%` }} />
                  </div>
                )}
                <p className="stat-sub">{s.sub}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="dashboard-split">
          <section className="panel-card quick-actions" aria-labelledby="actions-title">
            <div className="section-header">
              <h2 id="actions-title">Acciones rápidas</h2>
            </div>
            <div className="actions-grid">
              <Link to="/courts" className="action-card">
                <div className="action-card-icon">
                  <IconCourt size={20} />
                </div>
                <span className="action-card-title">
                  {isAdmin ? 'Gestionar Canchas' : 'Explorar Canchas'}
                </span>
                <span className="action-card-desc">
                  {isAdmin
                    ? 'Crear, editar tarifas y controlar disponibilidad.'
                    : 'Revisa superficies, precios y reserva al instante.'}
                </span>
              </Link>

              <Link to="/reservations" className="action-card">
                <div className="action-card-icon">
                  <IconCalendar size={20} />
                </div>
                <span className="action-card-title">
                  {isAdmin ? 'Ver Reservas' : 'Mis Reservas'}
                </span>
                <span className="action-card-desc">
                  Agenda un nuevo horario o administra reservas activas.
                </span>
              </Link>

              <Link to="/events" className="action-card">
                <div className="action-card-icon">
                  <IconGlobe size={20} />
                </div>
                <span className="action-card-title">Eventos Deportivos</span>
                <span className="action-card-desc">
                  Consulta partidos y torneos deportivos en vivo.
                </span>
              </Link>
            </div>
          </section>

          <section className="panel-card" aria-labelledby="courts-overview-title">
            <div className="section-header">
              <h2 id="courts-overview-title">Estado de pistas</h2>
              <Link to="/courts" className="btn-link-arrow">
                Ver todas <IconArrowRight size={14} />
              </Link>
            </div>
            <div className="court-mini-list">
              {courts.slice(0, 4).map((court) => (
                <div key={court.id} className="court-mini-item">
                  <div className="court-mini-info">
                    <span className="court-mini-name">{court.name}</span>
                    <span className="court-mini-meta">
                      {court.surface} · Bs. {court.pricePerHour}/hr
                    </span>
                  </div>
                  <div className="court-mini-right">
                    <span
                      className={`status-badge ${court.available ? 'available' : 'unavailable'}`}
                    >
                      {court.available ? 'Disponible' : 'Ocupada'}
                    </span>
                    {court.available && (
                      <Link
                        to={`/reservations?courtId=${court.id}`}
                        className="btn-secondary btn-sm"
                        aria-label={`Reservar ${court.name}`}
                      >
                        Reservar
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section aria-labelledby="recent-title">
          <div className="section-header">
            <h2 id="recent-title">{isAdmin ? 'Reservas recientes' : 'Mis reservas recientes'}</h2>
            {visibleReservations.length > 0 && (
              <Link to="/reservations" className="btn-link-arrow">
                Ir a reservas <IconArrowRight size={14} />
              </Link>
            )}
          </div>

          {visibleReservations.length === 0 ? (
            <div className="empty-state-box">
              <div className="empty-state-icon">
                <IconCalendar size={26} />
              </div>
              <h3>Todavía no hay reservas registradas</h3>
              <p>
                Selecciona una cancha disponible y reserva tu primer horario en menos de un minuto.
              </p>
              <Link to="/reservations" className="btn-primary">
                <IconPlus size={15} />
                Crear primera reserva
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table aria-label="Tabla de reservas recientes">
                <thead>
                  <tr>
                    <th scope="col">Cancha</th>
                    {isAdmin && <th scope="col">Usuario</th>}
                    <th scope="col">Fecha</th>
                    <th scope="col">Horario</th>
                    <th scope="col">Total</th>
                    <th scope="col">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleReservations.slice(-5).reverse().map((r) => (
                    <tr key={r.id}>
                      <td className="cell-strong">{r.courtName}</td>
                      {isAdmin && <td>{r.userName}</td>}
                      <td>{formatDisplayDate(r.date)}</td>
                      <td className="cell-muted">
                        {r.startTime} - {r.endTime}
                      </td>
                      <td className="cell-strong">Bs. {r.totalPrice.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge ${r.status}`}>
                          {RESERVATION_STATUS_LABELS[r.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
};

export default DashboardPage;
