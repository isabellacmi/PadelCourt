import type { Reservation } from '../interfaces';

export const RESERVATION_STATUS_LABELS: Record<Reservation['status'], string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
};

export function getLocalTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalCurrentTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function hasTimeOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && endA > startB;
}

export function findConflictingReservation(
  reservations: Reservation[],
  courtId: number,
  date: string,
  startTime: string,
  endTime: string
): Reservation | undefined {
  return reservations.find(
    (r) =>
      r.courtId === courtId &&
      r.date === date &&
      r.status !== 'cancelled' &&
      hasTimeOverlap(startTime, endTime, r.startTime, r.endTime)
  );
}
