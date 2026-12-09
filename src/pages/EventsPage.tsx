import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import { sportsApiService } from '../services';
import type { SportEvent } from '../interfaces';
import { formatDisplayDate } from '../utils/reservations';
import {
  IconAlertTriangle,
  IconCalendar,
  IconClock,
  IconClose,
  IconGlobe,
  IconRefresh,
  IconSearch,
  IconTrophy,
} from '../components/Icons';

const SUGGESTED_SPORTS = [
  { label: 'Pádel', value: 'padel' },
  { label: 'Tenis', value: 'tennis' },
  { label: 'Fútbol', value: 'football' },
  { label: 'Básquet', value: 'basketball' },
  { label: 'Vóley', value: 'volleyball' },
];

const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('padel');
  const [searchCount, setSearchCount] = useState(0);
  const [input, setInput] = useState('padel');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();

    sportsApiService
      .getSportsByName(query, controller.signal)
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setEvents([]);
        setError('No se pudo conectar con la API de deportes.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [query, searchCount]);

  const triggerSearch = (nextTerm: string) => {
    const normalized = nextTerm.trim() || 'padel';
    setLoading(true);
    setError('');
    setInput(normalized);
    setQuery(normalized);
    setSearchCount((c) => c + 1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSearch(input);
  };

  return (
    <>
      <SEOHead
        title="Eventos Deportivos"
        description="Consulta eventos deportivos en tiempo real desde TheSportsDB API."
      />
      <Navbar />

      <main className="page-content" aria-labelledby="events-title">
        <div className="page-header">
          <div className="page-header-copy">
            <span className="page-eyebrow">Calendario internacional</span>
            <h1 id="events-title">Eventos Deportivos</h1>
            <p className="page-subtitle">
              Descubre torneos y encuentros recientes consultando en vivo la API pública deportiva.
            </p>
          </div>
          <span className="api-badge">
            <IconGlobe size={14} />
            TheSportsDB API
          </span>
        </div>

        <section className="toolbar" aria-label="Buscar eventos deportivos">
          <form onSubmit={handleSearch} className="toolbar-row">
            <div className="search-input-wrap">
              <label htmlFor="event-search" className="sr-only">Buscar deporte o evento</label>
              <span className="search-input-icon">
                <IconSearch size={16} />
              </span>
              <input
                id="event-search"
                type="search"
                placeholder="Buscar deporte o torneo... (ej: tennis, football)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              {input && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setInput('')}
                  aria-label="Limpiar campo de búsqueda"
                >
                  <IconClose size={14} />
                </button>
              )}
            </div>
            <button type="submit" className="btn-primary">
              <IconSearch size={15} />
              Buscar
            </button>
          </form>

          <div className="filter-chips" role="group" aria-label="Deportes sugeridos">
            {SUGGESTED_SPORTS.map((sport) => (
              <button
                key={sport.value}
                type="button"
                className={`chip ${query.toLowerCase() === sport.value ? 'active' : ''}`}
                onClick={() => triggerSearch(sport.value)}
              >
                {sport.label}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="alert-error" role="alert">
            <span className="alert-error-body">
              <IconAlertTriangle size={17} />
              {error}
            </span>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => triggerSearch(query)}
            >
              <IconRefresh size={14} />
              Reintentar
            </button>
          </div>
        )}

        {loading && (
          <div className="events-grid" aria-live="polite" aria-label="Cargando eventos deportivos">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-media" />
                <div className="skeleton-body">
                  <div className="skeleton-line medium" />
                  <div className="skeleton-line short" />
                  <div className="skeleton-line" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="empty-state-box">
            <div className="empty-state-icon">
              <IconTrophy size={26} />
            </div>
            <h3>Sin resultados para «{query}»</h3>
            <p>
              No encontramos eventos con ese término en TheSportsDB. Prueba con otro deporte o liga.
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => triggerSearch('tennis')}
            >
              Explorar eventos de Tenis
            </button>
          </div>
        )}

        {!loading && events.length > 0 && (
          <>
            <div className="events-meta-bar">
              <span>
                Mostrando <strong>{events.length}</strong> evento{events.length !== 1 ? 's' : ''} para «{query}»
              </span>
            </div>

            <div className="events-grid" role="list" aria-label="Lista de eventos deportivos">
              {events.map((ev) => {
                const showThumb = Boolean(ev.strThumb) && !brokenImages[ev.idEvent];
                const hasScore = ev.intHomeScore !== null && ev.intAwayScore !== null;

                return (
                  <article
                    key={ev.idEvent}
                    className="event-card"
                    role="listitem"
                    aria-label={`Evento: ${ev.strEvent}`}
                  >
                    <div className="event-media">
                      {showThumb && ev.strThumb ? (
                        <img
                          src={ev.strThumb}
                          alt={`Imagen del evento ${ev.strEvent}`}
                          className="event-thumb"
                          loading="lazy"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [ev.idEvent]: true }))
                          }
                        />
                      ) : (
                        <div className="event-media-placeholder" aria-hidden="true">
                          <IconTrophy size={34} />
                          <span>{ev.strSport || 'Deporte'}</span>
                        </div>
                      )}
                      {ev.strSport && (
                        <span className="event-sport-badge">{ev.strSport}</span>
                      )}
                    </div>

                    <div className="event-info">
                      <h3 className="event-name">{ev.strEvent}</h3>

                      {ev.strHomeTeam && ev.strAwayTeam && (
                        <div className="event-matchup">
                          <span>{ev.strHomeTeam}</span>
                          <span className="event-score-pill">
                            {hasScore ? `${ev.intHomeScore} - ${ev.intAwayScore}` : 'VS'}
                          </span>
                          <span>{ev.strAwayTeam}</span>
                        </div>
                      )}

                      <ul className="event-details">
                        {ev.strLeague && (
                          <li>
                            <IconTrophy size={14} />
                            <span>{ev.strLeague}</span>
                          </li>
                        )}
                        {ev.dateEvent && (
                          <li>
                            <IconCalendar size={14} />
                            <span>{formatDisplayDate(ev.dateEvent)}</span>
                          </li>
                        )}
                        {ev.strTime && (
                          <li>
                            <IconClock size={14} />
                            <span>{ev.strTime.slice(0, 5)}</span>
                          </li>
                        )}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default EventsPage;
