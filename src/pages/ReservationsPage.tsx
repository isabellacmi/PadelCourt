import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { courtsService, reservationsService } from '../services';
import type { Court, Reservation } from '../interfaces';
import {
  RESERVATION_STATUS_LABELS,
  addMinutesToTime,
  findConflictingReservation,
  formatDisplayDate,
  formatDuration,
  getLocalCurrentTime,
  getLocalTodayISO,
} from '../utils/reservations';
import {
  IconCalendar,
  IconCheckCircle,
  IconClock,
  IconTrash,
} from '../components/Icons';

type StatusFilter = 'all' | 'confirmed' | 'cancelled';

const DURATION_OPTIONS = [
  { label: '1 hora', minutes: 60 },
  { label: '1h 30m', minutes: 90 },
  { label: '2 horas', minutes: 120 },
];

const ReservationsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [searchParams] = useSearchParams();
  const today = getLocalTodayISO();

  const [courts, setCourts] = useState<Court[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [form, setForm] = useState(() => ({
    courtId: searchParams.get('courtId') || '',
    date: today,
    startTime: '',
    endTime: '',
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [reservationToCancel, setReservationToCancel] = useState<Reservation | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = useCallback(() => {
    courtsService.getAll().then(setCourts);
    reservationsService.getAll().then(setReservations);
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const applyDuration = (minutes: number) => {
    if (!form.startTime) return;
    const computedEnd = addMinutesToTime(form.startTime, minutes);
    if (computedEnd) {
      updateField('endTime', computedEnd);
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    const currentToday = getLocalTodayISO();

    if (!form.courtId || !availableCourts.some((c) => c.id === Number(form.courtId))) {
      errs.courtId = 'Selecciona una cancha disponible.';
    }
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
      setForm({ courtId: '', date: today, startTime: '', endTime: '' });
      setErrors({});
      setToast({ msg: `Reserva confirmada. Total: Bs. ${total.toFixed(2)}`, type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear la reserva.';
      setToast({ msg: message, type: 'error' });
    }
  };

  const confirmCancel = async () => {
    if (!reservationToCancel) return;
    try {
      await reservationsService.cancel(reservationToCancel.id);
      load();
      setToast({ msg: 'Reserva cancelada correctamente.', type: 'error' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo cancelar la reserva.';
      setToast({ msg: message, type: 'error' });
    } finally {
      setReservationToCancel(null);
    }
  };

  const availableCourts = useMemo(() => courts.filter((c) => c.available), [courts]);

  const occupiedSlots = useMemo(() => {
    if (!form.courtId || !form.date) return [];
    const targetCourtId = Number(form.courtId);
    return reservations
      .filter(
        (r) =>
          r.courtId === targetCourtId &&
          r.date === form.date &&
          r.status !== 'cancelled'
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [reservations, form.courtId, form.date]);

  const visible = useMemo(() => {
    const scoped = isAdmin ? reservations : reservations.filter((r) => r.userId === user?.id);
    return [...scoped].reverse();
  }, [isAdmin, reservations, user?.id]);

  const statusCounts = useMemo(
    () => ({
      all: visible.length,
      confirmed: visible.filter((r) => r.status === 'confirmed').length,
      cancelled: visible.filter((r) => r.status === 'cancelled').length,
    }),
    [visible]
  );

  const filteredReservations = useMemo(() => {
    if (statusFilter === 'all') return visible;
    return visible.filter((r) => r.status === statusFilter);
  }, [visible, statusFilter]);

  const selectedCourt = availableCourts.find((c) => c.id === Number(form.courtId));
  const estimatedPrice = selectedCourt
    ? calcPrice(form.startTime, form.endTime, selectedCourt.pricePerHour)
    : 0;
  const durationLabel = formatDuration(form.startTime, form.endTime);

  return (
    <>
      <SEOHead title="Reservas" description="Gestión de reservas de canchas de pádel." />
      <Navbar />

      <main className="page-content" aria-labelledby="res-title">
        <div className="page-header">
          <div className="page-header-copy">
            <span className="page-eyebrow">Agenda y horarios</span>
            <h1 id="res-title">Reservas</h1>
            <p className="page-subtitle">
              Agenda una pista disponible con verificación automática de horarios ocupados.
            </p>
          </div>
        </div>

        <section aria-labelledby="new-res-title" className="reservation-form-section">
          <h2 id="new-res-title">Nueva Reserva</h2>
          <p className="reservation-form-lead">
            Elige cancha, fecha y hora de inicio; puedes usar los accesos rápidos de duración.
          </p>

          <form onSubmit={handleSubmit} className="reservation-form" noValidate aria-label="Formulario de nueva reserva">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="courtId">Cancha *</label>
                <select
                  id="courtId"
                  className={errors.courtId ? 'input-error' : undefined}
                  value={selectedCourt ? String(selectedCourt.id) : ''}
                  onChange={(e) => updateField('courtId', e.target.value)}
                >
                  <option value="">Seleccionar cancha...</option>
                  {availableCourts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — Bs. {c.pricePerHour}/hr ({c.surface})
                    </option>
                  ))}
                </select>
                {errors.courtId && <span className="error" role="alert">{errors.courtId}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="res-date">Fecha *</label>
                <input
                  id="res-date"
                  type="date"
                  className={errors.date ? 'input-error' : undefined}
                  value={form.date}
                  min={today}
                  onChange={(e) => updateField('date', e.target.value)}
                />
                {errors.date && <span className="error" role="alert">{errors.date}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="startTime">Hora inicio *</label>
                <input
                  id="startTime"
                  type="time"
                  className={errors.startTime ? 'input-error' : undefined}
                  value={form.startTime}
                  onChange={(e) => updateField('startTime', e.target.value)}
                />
                {errors.startTime && <span className="error" role="alert">{errors.startTime}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="endTime">Hora fin *</label>
                <input
                  id="endTime"
                  type="time"
                  className={errors.endTime ? 'input-error' : undefined}
                  value={form.endTime}
                  onChange={(e) => updateField('endTime', e.target.value)}
                />
                {errors.endTime && <span className="error" role="alert">{errors.endTime}</span>}
              </div>
            </div>

            {form.startTime && (
              <div className="quick-duration-bar" role="group" aria-label="Duración rápida">
                <span className="quick-duration-label">Duración rápida:</span>
                {DURATION_OPTIONS.map((opt) => {
                  const targetEnd = addMinutesToTime(form.startTime, opt.minutes);
                  const isSelected = targetEnd === form.endTime;
                  return (
                    <button
                      key={opt.minutes}
                      type="button"
                      className={`chip ${isSelected ? 'active' : ''}`}
                      onClick={() => applyDuration(opt.minutes)}
                    >
                      <IconClock size={13} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            {selectedCourt && form.date && (
              <div className="slots-panel" aria-live="polite">
                <div className="slots-panel-header">
                  <IconCalendar size={15} />
                  <span>
                    Disponibilidad de {selectedCourt.name} el {formatDisplayDate(form.date)}
                  </span>
                </div>
                {occupiedSlots.length > 0 ? (
                  <div className="slots-list">
                    {occupiedSlots.map((slot) => (
                      <span key={slot.id} className="slot-pill">
                        <IconClock size={12} />
                        Ocupado: {slot.startTime} – {slot.endTime}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="slots-free-msg">
                    <IconCheckCircle size={15} />
                    Sin horarios ocupados ese día — pista completamente libre.
                  </span>
                )}
              </div>
            )}

            {estimatedPrice > 0 && selectedCourt && (
              <div className="price-summary" aria-live="polite">
                <div className="price-summary-details">
                  <strong>{selectedCourt.name}</strong>
                  <span>
                    {form.date ? `${formatDisplayDate(form.date)} · ` : ''}
                    {form.startTime} – {form.endTime} ({durationLabel}) · Bs. {selectedCourt.pricePerHour}/hr
                  </span>
                </div>
                <div className="price-summary-total">
                  Bs. {estimatedPrice.toFixed(2)}
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary">
              <IconCheckCircle size={16} />
              Confirmar Reserva
            </button>
          </form>
        </section>

        <section aria-labelledby="list-title">
          <div className="section-header">
            <h2 id="list-title">{isAdmin ? 'Todas las Reservas' : 'Mis Reservas'}</h2>
            {visible.length > 0 && (
              <div className="filter-chips" role="group" aria-label="Filtrar reservas por estado">
                <button
                  type="button"
                  className={`chip ${statusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('all')}
                >
                  Todas <span className="chip-count">{statusCounts.all}</span>
                </button>
                <button
                  type="button"
                  className={`chip ${statusFilter === 'confirmed' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('confirmed')}
                >
                  Confirmadas <span className="chip-count">{statusCounts.confirmed}</span>
                </button>
                <button
                  type="button"
                  className={`chip ${statusFilter === 'cancelled' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('cancelled')}
                >
                  Canceladas <span className="chip-count">{statusCounts.cancelled}</span>
                </button>
              </div>
            )}
          </div>

          {filteredReservations.length === 0 ? (
            <div className="empty-state-box">
              <div className="empty-state-icon">
                <IconCalendar size={26} />
              </div>
              <h3>
                {visible.length === 0
                  ? 'No hay reservas registradas'
                  : 'No hay reservas en esta categoría'}
              </h3>
              <p>
                {visible.length === 0
                  ? 'Completa el formulario superior para agendar tu primera pista.'
                  : 'Cambia el filtro de estado para consultar el resto de tus reservas.'}
              </p>
              {statusFilter !== 'all' && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setStatusFilter('all')}
                >
                  Ver todas las reservas
                </button>
              )}
            </div>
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
                  {filteredReservations.map((r) => (
                    <tr key={r.id}>
                      <td className="cell-strong">{r.courtName}</td>
                      {isAdmin && <td>{r.userName}</td>}
                      <td>{formatDisplayDate(r.date)}</td>
                      <td className="cell-muted">{r.startTime} - {r.endTime}</td>
                      <td className="cell-strong">Bs. {r.totalPrice.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge ${r.status}`}>
                          {RESERVATION_STATUS_LABELS[r.status]}
                        </span>
                      </td>
                      <td>
                        {r.status !== 'cancelled' && (isAdmin || r.userId === user?.id) ? (
                          <button
                            type="button"
                            className="btn-delete btn-sm"
                            onClick={() => setReservationToCancel(r)}
                            aria-label={`Cancelar reserva de ${r.courtName}`}
                          >
                            <IconTrash size={13} /> Cancelar
                          </button>
                        ) : (
                          <span className="cell-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {reservationToCancel && (
          <ConfirmModal
            title="¿Cancelar esta reserva?"
            description={`Se cancelará la reserva de ${reservationToCancel.courtName} el ${formatDisplayDate(reservationToCancel.date)} de ${reservationToCancel.startTime} a ${reservationToCancel.endTime}. El horario volverá a quedar libre.`}
            confirmLabel="Sí, cancelar reserva"
            onConfirm={confirmCancel}
            onCancel={() => setReservationToCancel(null)}
          />
        )}

        {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </main>
    </>
  );
};

export default ReservationsPage;
