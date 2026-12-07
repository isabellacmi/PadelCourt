import type { Court, Reservation, SportEvent } from '../interfaces';
import { findConflictingReservation } from '../utils/reservations';

const COURTS_KEY = 'padel_courts';
const RESERVATIONS_KEY = 'padel_reservations';

export const DEFAULT_COURT_IMAGE =
  'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400';

const DEFAULT_COURTS: Court[] = [
  {
    id: 1,
    name: 'Cancha Alfa',
    surface: 'Cristal',
    capacity: 4,
    pricePerHour: 80,
    available: true,
    imageUrl: DEFAULT_COURT_IMAGE,
    description: 'Cancha profesional con pared de cristal y techo semi-abierto.',
  },
  {
    id: 2,
    name: 'Cancha Beta',
    surface: 'Césped artificial',
    capacity: 4,
    pricePerHour: 60,
    available: true,
    imageUrl: 'https://images.unsplash.com/photo-1626248801379-51a0748a5f96?w=400',
    description: 'Ideal para principiantes, piso de césped de última generación.',
  },
  {
    id: 3,
    name: 'Cancha Gamma',
    surface: 'Hormigón poroso',
    capacity: 4,
    pricePerHour: 50,
    available: false,
    imageUrl: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=400',
    description: 'Superficie dura, excelente drenaje para juego en exteriores.',
  },
];

function readStorageArray<T>(key: string, fallback: T[]): T[] {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCourts(): Court[] {
  const stored = localStorage.getItem(COURTS_KEY);
  if (!stored) {
    writeStorage(COURTS_KEY, DEFAULT_COURTS);
    return [...DEFAULT_COURTS];
  }
  const parsed = readStorageArray<Court>(COURTS_KEY, []);
  if (parsed.length === 0 && stored !== '[]') {
    writeStorage(COURTS_KEY, DEFAULT_COURTS);
    return [...DEFAULT_COURTS];
  }
  return parsed;
}

function saveCourts(courts: Court[]): void {
  writeStorage(COURTS_KEY, courts);
}

function getReservations(): Reservation[] {
  return readStorageArray<Reservation>(RESERVATIONS_KEY, []);
}

function saveReservations(reservations: Reservation[]): void {
  writeStorage(RESERVATIONS_KEY, reservations);
}

export const courtsService = {
  getAll: (): Promise<Court[]> => Promise.resolve(getCourts()),

  getById: (id: number): Promise<Court | undefined> =>
    Promise.resolve(getCourts().find((c) => c.id === id)),

  create: (court: Omit<Court, 'id'>): Promise<Court> => {
    const courts = getCourts();
    const newCourt: Court = {
      ...court,
      imageUrl: court.imageUrl.trim() || DEFAULT_COURT_IMAGE,
      id: Date.now(),
    };
    saveCourts([...courts, newCourt]);
    return Promise.resolve(newCourt);
  },

  update: (id: number, data: Partial<Court>): Promise<Court> => {
    const courts = getCourts();
    const idx = courts.findIndex((c) => c.id === id);
    if (idx === -1) return Promise.reject(new Error('Cancha no encontrada.'));

    const updated: Court = {
      ...courts[idx],
      ...data,
      imageUrl:
        data.imageUrl !== undefined
          ? data.imageUrl.trim() || DEFAULT_COURT_IMAGE
          : courts[idx].imageUrl,
    };
    courts[idx] = updated;
    saveCourts(courts);

    if (data.name) {
      const reservations = getReservations();
      let changed = false;
      const synced = reservations.map((r) => {
        if (r.courtId === id && r.courtName !== updated.name) {
          changed = true;
          return { ...r, courtName: updated.name };
        }
        return r;
      });
      if (changed) saveReservations(synced);
    }

    return Promise.resolve(updated);
  },

  delete: (id: number): Promise<void> => {
    const courts = getCourts().filter((c) => c.id !== id);
    saveCourts(courts);
    return Promise.resolve();
  },
};

export const reservationsService = {
  getAll: (): Promise<Reservation[]> => Promise.resolve(getReservations()),

  create: (res: Omit<Reservation, 'id'>): Promise<Reservation> => {
    const court = getCourts().find((c) => c.id === res.courtId);
    if (!court || !court.available) {
      return Promise.reject(new Error('La cancha seleccionada no está disponible.'));
    }

    const all = getReservations();
    const conflict = findConflictingReservation(
      all,
      res.courtId,
      res.date,
      res.startTime,
      res.endTime
    );
    if (conflict) {
      return Promise.reject(
        new Error(
          `La cancha ya está reservada de ${conflict.startTime} a ${conflict.endTime} en esa fecha.`
        )
      );
    }

    const newRes: Reservation = { ...res, id: Date.now() };
    saveReservations([...all, newRes]);
    return Promise.resolve(newRes);
  },

  cancel: (id: number): Promise<Reservation> => {
    const all = getReservations();
    const idx = all.findIndex((r) => r.id === id);
    if (idx === -1) return Promise.reject(new Error('Reserva no encontrada.'));

    const updated: Reservation = { ...all[idx], status: 'cancelled' };
    all[idx] = updated;
    saveReservations(all);
    return Promise.resolve(updated);
  },

  delete: (id: number): Promise<void> => {
    const all = getReservations();
    saveReservations(all.filter((r) => r.id !== id));
    return Promise.resolve();
  },
};

export const sportsApiService = {
  getPadelEvents: async (signal?: AbortSignal): Promise<SportEvent[]> => {
    const res = await fetch(
      'https://www.thesportsdb.com/api/v1/json/3/searchevents.php?e=padel',
      { signal }
    );
    if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
    const data = await res.json();
    return data.event || [];
  },

  getSportsByName: async (sport: string, signal?: AbortSignal): Promise<SportEvent[]> => {
    const res = await fetch(
      `https://www.thesportsdb.com/api/v1/json/3/searchevents.php?e=${encodeURIComponent(sport)}`,
      { signal }
    );
    if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
    const data = await res.json();
    return data.event || [];
  },
};
