import React from 'react';
import type { Court } from '../interfaces';
import { DEFAULT_COURT_IMAGE } from '../services';

interface CourtCardProps {
  court: Court;
  isAdmin: boolean;
  onEdit?: (court: Court) => void;
  onDelete?: (id: number) => void;
}

const IconEdit = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const IconTrash = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/>
    <path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const CourtCard: React.FC<CourtCardProps> = ({ court, isAdmin, onEdit, onDelete }) => {
  return (
    <article className="court-card" aria-label={`Cancha ${court.name}`}>
      <img
        src={court.imageUrl || DEFAULT_COURT_IMAGE}
        alt={`Vista de la cancha ${court.name}`}
        className="court-img"
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget;
          if (img.src !== DEFAULT_COURT_IMAGE) {
            img.src = DEFAULT_COURT_IMAGE;
          }
        }}
      />
      <div className="court-info">
        <h3 className="court-name">{court.name}</h3>
        <p className="court-desc">{court.description}</p>
        <ul className="court-details" aria-label="Detalles de la cancha">
          <li><strong>Superficie:</strong> {court.surface}</li>
          <li><strong>Capacidad:</strong> {court.capacity} jugadores</li>
          <li><strong>Precio/hora:</strong> Bs. {court.pricePerHour}</li>
          <li>
            <strong>Estado:</strong>{' '}
            <span className={`status-badge ${court.available ? 'available' : 'unavailable'}`}>
              {court.available ? 'Disponible' : 'No disponible'}
            </span>
          </li>
        </ul>

        {isAdmin && (
          <div className="court-actions" role="group" aria-label="Acciones de cancha">
            <button className="btn-edit" onClick={() => onEdit?.(court)} aria-label={`Editar cancha ${court.name}`}>
              <IconEdit /> Editar
            </button>
            <button className="btn-delete" onClick={() => onDelete?.(court.id)} aria-label={`Eliminar cancha ${court.name}`}>
              <IconTrash /> Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default CourtCard;
