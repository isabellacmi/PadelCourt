import React from 'react';
import { Link } from 'react-router-dom';
import type { Court } from '../interfaces';
import { DEFAULT_COURT_IMAGE } from '../services';
import {
  IconCalendar,
  IconCourt,
  IconEdit,
  IconTrash,
  IconUsers,
} from './Icons';

interface CourtCardProps {
  court: Court;
  isAdmin: boolean;
  onEdit?: (court: Court) => void;
  onDelete?: (court: Court) => void;
}

const CourtCard: React.FC<CourtCardProps> = ({ court, isAdmin, onEdit, onDelete }) => {
  return (
    <article className="court-card" aria-label={`Cancha ${court.name}`}>
      <div className="court-media">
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
        <span
          className={`status-badge court-status-float ${court.available ? 'available' : 'unavailable'}`}
        >
          {court.available ? 'Disponible' : 'No disponible'}
        </span>
        <div className="court-price-pill">
          Bs. {court.pricePerHour} <span>/ hora</span>
        </div>
      </div>

      <div className="court-info">
        <h3 className="court-name">{court.name}</h3>
        <p className="court-desc">{court.description}</p>

        <div className="court-meta-grid" aria-label="Detalles de la cancha">
          <div className="court-meta-item">
            <IconCourt size={15} />
            <span>{court.surface}</span>
          </div>
          <div className="court-meta-item">
            <IconUsers size={15} />
            <span>{court.capacity} jugadores</span>
          </div>
        </div>

        <div className="court-card-footer">
          {court.available ? (
            <Link
              to={`/reservations?courtId=${court.id}`}
              className="btn-reserve"
              aria-label={`Reservar ${court.name}`}
            >
              <IconCalendar size={15} />
              Reservar esta cancha
            </Link>
          ) : (
            <button type="button" className="btn-secondary btn-full" disabled>
              Temporalmente no disponible
            </button>
          )}

          {isAdmin && (
            <div className="court-actions" role="group" aria-label="Acciones de cancha">
              <button
                type="button"
                className="btn-edit"
                onClick={() => onEdit?.(court)}
                aria-label={`Editar cancha ${court.name}`}
              >
                <IconEdit size={14} /> Editar
              </button>
              <button
                type="button"
                className="btn-delete"
                onClick={() => onDelete?.(court)}
                aria-label={`Eliminar cancha ${court.name}`}
              >
                <IconTrash size={14} /> Eliminar
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default CourtCard;
