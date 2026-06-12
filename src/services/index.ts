import type { Court, Reservation, SportEvent } from '../interfaces';

const COURTS_KEY = 'padel_courts';
const RESERVATIONS_KEY = 'padel_reservations';

const DEFAULT_COURTS: Court[] = [
  {
    id: 1,
    name: 'Cancha Alfa',
    surface: 'Cristal',
    capacity: 4,
    pricePerHour: 80,
    available: true,
    imageUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400',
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

function getCourts(): Court[] {
  const stored = localStorage.getItem(COURTS_KEY);
  if (!stored) {
    localStorage.setItem(COURTS_KEY, JSON.stringify(DEFAULT_COURTS));
    return DEFAULT_COURTS;
  }
  return JSON.parse(stored);
}

function saveCourts(courts: Court[]): void {
  localStorage.setItem(COURTS_KEY, JSON.stringify(courts));
}

export const courtsService = {
  getAll: (): Promise<Court[]> => Promise.resolve(getCourts()),

  getById: (id: number): Promise<Court | undefined> =>
    Promise.resolve(getCourts().find((c) => c.id === id)),

  create: (court: Omit<Court, 'id'>): Promise<Court> => {
    const courts = getCourts();
    const newCourt: Court = { ...court, id: Date.now() };
    saveCourts([...courts, newCourt]);
    return Promise.resolve(newCourt);
  },

  update: (id: number, data: Partial<Court>): Promise<Court> => {
    const courts = getCourts();
    const idx = courts.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Court not found');
    courts[idx] = { ...courts[idx], ...data };
    saveCourts(courts);
    return Promise.resolve(courts[idx]);
  },

  delete: (id: number): Promise<void> => {
    const courts = getCourts().filter((c) => c.id !== id);
    saveCourts(courts);
    return Promise.resolve();
  },
};

export const reservationsService = {
  getAll: (): Promise<Reservation[]> => {
    const stored = localStorage.getItem(RESERVATIONS_KEY);
    return Promise.resolve(stored ? JSON.parse(stored) : []);
  },

  create: (res: Omit<Reservation, 'id'>): Promise<Reservation> => {
    const stored = localStorage.getItem(RESERVATIONS_KEY);
    const all: Reservation[] = stored ? JSON.parse(stored) : [];
    const newRes: Reservation = { ...res, id: Date.now() };
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify([...all, newRes]));
    return Promise.resolve(newRes);
  },

  delete: (id: number): Promise<void> => {
    const stored = localStorage.getItem(RESERVATIONS_KEY);
    const all: Reservation[] = stored ? JSON.parse(stored) : [];
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(all.filter((r) => r.id !== id)));
    return Promise.resolve();
  },
};

// Public REST API - TheSportsDB (free, no key required)
export const sportsApiService = {
  getPadelEvents: async (): Promise<SportEvent[]> => {
    const res = await fetch(
      'https://www.thesportsdb.com/api/v1/json/3/searchevents.php?e=padel'
    );
    const data = await res.json();
    return data.event || [];
  },

  getSportsByName: async (sport: string): Promise<SportEvent[]> => {
    const res = await fetch(
      `https://www.thesportsdb.com/api/v1/json/3/searchevents.php?e=${encodeURIComponent(sport)}`
    );
    const data = await res.json();
    return data.event || [];
  },
};
