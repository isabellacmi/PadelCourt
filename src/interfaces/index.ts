export interface User {
  id: number;
  username: string;
  password: string;
  role: 'admin' | 'user';
  name: string;
}

export interface Court {
  id: number;
  name: string;
  surface: string;
  capacity: number;
  pricePerHour: number;
  available: boolean;
  imageUrl: string;
  description: string;
}

export interface Reservation {
  id: number;
  courtId: number;
  courtName: string;
  userId: number;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  totalPrice: number;
}

export type AuthUser = Omit<User, 'password'>;

export interface AuthContextType {
  user: AuthUser | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

// SportAPI types (public API - sportsdb)
export interface SportEvent {
  idEvent: string;
  strEvent: string;
  strSport: string;
  strLeague: string;
  dateEvent: string;
  strTime: string;
  strHomeTeam: string;
  strAwayTeam: string;
  strThumb: string | null;
  intHomeScore: string | null;
  intAwayScore: string | null;
}
