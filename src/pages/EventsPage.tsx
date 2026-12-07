import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import { sportsApiService } from '../services';
import type { SportEvent } from '../interfaces';

const IconGlobe = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);

const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('padel');
  const [searchCount, setSearchCount] = useState(0);
  const [input, setInput] = useState('padel');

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setQuery(input.trim() || 'padel');
    setSearchCount((c) => c + 1);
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
          <h1 id="events-title">Eventos Deportivos</h1>
          <span className="api-badge">
            <IconGlobe />
            TheSportsDB API
          </span>
        </div>

        <form onSubmit={handleSearch} className="search-bar" aria-label="Buscar eventos deportivos">
          <label htmlFor="event-search" className="sr-only">Buscar deporte o evento</label>
          <input
            id="event-search"
            type="search"
            placeholder="Buscar deporte... (ej: tennis, football)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn-primary">Buscar</button>
        </form>

        {loading && <p className="loading" aria-live="polite">Consultando API pública...</p>}

        {error && (
          <div className="alert-error" role="alert">{error}</div>
        )}

        {!loading && !error && events.length === 0 && (
          <p className="empty-state">No se encontraron eventos para "{query}".</p>
        )}

        {!loading && events.length > 0 && (
          <div className="events-grid" role="list" aria-label="Lista de eventos deportivos">
            {events.map((ev) => (
              <article key={ev.idEvent} className="event-card" role="listitem" aria-label={`Evento: ${ev.strEvent}`}>
                {ev.strThumb && (
                  <img
                    src={ev.strThumb}
                    alt={`Imagen del evento ${ev.strEvent}`}
                    className="event-thumb"
                    loading="lazy"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                )}
                <div className="event-info">
                  <h3 className="event-name">{ev.strEvent}</h3>
                  <ul className="event-details">
                    <li><strong>Deporte:</strong> {ev.strSport}</li>
                    <li><strong>Liga:</strong> {ev.strLeague}</li>
                    {ev.dateEvent && <li><strong>Fecha:</strong> {ev.dateEvent}</li>}
                    {ev.strHomeTeam && (
                      <li>
                        <strong>Equipos:</strong> {ev.strHomeTeam}{' '}
                        {ev.intHomeScore !== null ? `${ev.intHomeScore} - ${ev.intAwayScore}` : 'vs'}{' '}
                        {ev.strAwayTeam}
                      </li>
                    )}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default EventsPage;
