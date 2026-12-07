import React, { useEffect, useState, useCallback } from 'react';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { courtsService, reservationsService } from '../services';
import type { Court, Reservation } from '../interfaces';
import {
  RESERVATION_STATUS_LABELS,
  findConflictingReservation,
  getLocalCurrentTime,
  getLocalTodayISO,
} from '../utils/reservations';

const IconTrash = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const ReservationsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [courts, setCourts] = useState<Court[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [form, setForm] = useState({ courtId: '', date: '', startTime: '', endTime: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const today = getLocalTodayISO();

  const load = useCallback(() => {
    courtsService.getAll().then(setCourts);
    reservationsService.getAll().then(setReservations);
  }, []);

  useEffect(() => { load(); }, [load]);

  const validate = () => {
    const errs: Record<string, string> = {};
    const currentToday = getLocalTodayISO();

    if (!form.courtId) errs.courtId = 'Selecciona una cancha.';
    if (!form.date) {
      errs.date = 'La fecha es obligatoria.';
    } else if (form.date < currentToday) {
      errs.date = 'No puedes reservar en una fecha pasada.';
    }

    if (!form.startTime) {
      errs.startTime = 'La hora de inicio es obligatoria.';
    } else if (form.date === currentToday && form.startTime < getLocalCurrentTime()) {
      errs.startTime = 'La hora de inicio no puede estar en el pasado.';
    }

    if (!form.endTime) {
      errs.endTime = 'La hora de fin es obligatoria.';
    } else if (form.startTime && form.startTime >= form.endTime) {
      errs.endTime = 'La hora de fin debe ser posterior al inicio.';
    }

    if (
      Object.keys(errs).length === 0 &&
      form.courtId &&
      form.date &&
      form.startTime &&
      form.endTime
    ) {
      const conflict = findConflictingReservation(
        reservations,
        Number(form.courtId),
        form.date,
        form.startTime,
        form.endTime
      );
      if (conflict) {
        errs.endTime = `Ya existe una reserva en esa cancha de ${conflict.startTime} a ${conflict.endTime}.`;
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const calcPrice = (start: string, end: string, pricePerHour: number) => {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const hours = (eh * 60 + em - (sh * 60 + sm)) / 60;
    return Math.max(0, hours * pricePerHour);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !user) return;
    const court = courts.find((c) => c.id === Number(form.courtId));
    if (!court) return;
    const total = calcPrice(form.startTime, form.endTime, court.pricePerHour);
    try {
      await reservationsService.create({
        courtId: court.id,
        courtName: court.name,
        userId: user.id,
        userName: user.name,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        status: 'confirmed',
        totalPrice: total,
      });
      load();
      setForm({ courtId: '', date: '', startTime: '', endTime: '' });
      setErrors({});
      setToast({ msg: `Reserva creada. Total: Bs. ${total.toFixed(2)}`, type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear la reserva.';
      setToast({ msg: message, type: 'error' });
    }
  };

  const handleCancel = async (reservation: Reservation) => {
    if (!isAdmin && reservation.userId !== user?.id) return;
    if (reservation.status === 'cancelled') return;
    if (!confirm('¿Cancelar esta reserva?')) return;
    try {
      await reservationsService.cancel(reservation.id);
      load();
      setToast({ msg: 'Reserva cancelada.', type: 'error' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo cancelar la reserva.';
      setToast({ msg: message, type: 'error' });
    }
  };

  const visible = isAdmin ? reservations : reservations.filter((r) => r.userId === user?.id);
  const selectedCourt = courts.find((c) => c.id === Number(form.courtId));
  const estimatedPrice = selectedCourt
    ? calcPrice(form.startTime, form.endTime, selectedCourt.pricePerHour)
    : 0;

  return (
    <>
      <SEOHead title="Reservas" description="Gestión de reservas de canchas de pádel." />
      <Navbar />

      <main className="page-content" aria-labelledby="res-title">
        <div className="page-header">
          <h1 id="res-title">Reservas</h1>
        </div>

        <section aria-labelledby="new-res-title" className="reservation-form-section">
          <h2 id="new-res-title">Nueva Reserva</h2>
          <form onSubmit={handleSubmit} className="reservation-form" noValidate aria-label="Formulario de nueva reserva">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="courtId">Cancha *</label>
                <select id="courtId" value={form.courtId} onChange={(e) => setForm({ ...form, courtId: e.target.value })}>
                  <option value="">Seleccionar cancha...</option>
                  {courts.filter((c) => c.available).map((c) => (
                    <option key={c.id} value={c.id}>{c.name} — Bs. {c.pricePerHour}/hr</option>
                  ))}
                </select>
                {errors.courtId && <span className="error" role="alert">{errors.courtId}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="res-date">Fecha *</label>
                <input
                  id="res-date" type="date" value={form.date}
                  min={today}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                {errors.date && <span className="error" role="alert">{errors.date}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="startTime">Hora inicio *</label>
                <input id="startTime" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
                {errors.startTime && <span className="error" role="alert">{errors.startTime}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="endTime">Hora fin *</label>
                <input id="endTime" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
                {errors.endTime && <span className="error" role="alert">{errors.endTime}</span>}
              </div>
            </div>

            {estimatedPrice > 0 && (
              <p className="price-preview">
                Total estimado: <strong>Bs. {estimatedPrice.toFixed(2)}</strong>
              </p>
            )}

            <button type="submit" className="btn-primary">Confirmar Reserva</button>
          </form>
        </section>

        <section aria-labelledby="list-title">
          <h2 id="list-title">{isAdmin ? 'Todas las Reservas' : 'Mis Reservas'}</h2>
          {visible.length === 0 ? (
            <p className="empty-state">No hay reservas registradas.</p>
          ) : (
            <div className="table-responsive">
              <table aria-label="Tabla de reservas">
                <thead>
                  <tr>
                    <th scope="col">Cancha</th>
                    {isAdmin && <th scope="col">Usuario</th>}
                    <th scope="col">Fecha</th>
                    <th scope="col">Horario</th>
                    <th scope="col">Total</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.id}>
                      <td>{r.courtName}</td>
                      {isAdmin && <td>{r.userName}</td>}
                      <td>{r.date}</td>
                      <td>{r.startTime} - {r.endTime}</td>
                      <td>Bs. {r.totalPrice.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge ${r.status}`}>
                          {RESERVATION_STATUS_LABELS[r.status]}
                        </span>
                      </td>
                      <td>
                        {r.status !== 'cancelled' && (isAdmin || r.userId === user?.id) ? (
                          <button
                            className="btn-delete btn-sm"
                            onClick={() => handleCancel(r)}
                            aria-label={`Cancelar reserva de ${r.courtName}`}
                          >
                            <IconTrash /> Cancelar
                          </button>
                        ) : (
                          <span>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </main>
    </>
  );
};

export default ReservationsPage;
