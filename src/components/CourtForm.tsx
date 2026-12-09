import React, { useState, useEffect } from 'react';
import type { Court } from '../interfaces';
import { DEFAULT_COURT_IMAGE } from '../services';
import { IconClose } from './Icons';

interface CourtFormProps {
  court?: Court | null;
  onSubmit: (data: Omit<Court, 'id'>) => void;
  onClose: () => void;
}

const EMPTY_FORM = {
  name: '',
  surface: '',
  capacity: 4,
  pricePerHour: 0,
  available: true,
  imageUrl: '',
  description: '',
};

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getInitialForm(court?: Court | null) {
  if (!court) return EMPTY_FORM;
  return {
    name: court.name,
    surface: court.surface,
    capacity: court.capacity,
    pricePerHour: court.pricePerHour,
    available: court.available,
    imageUrl: court.imageUrl,
    description: court.description,
  };
}

const CourtForm: React.FC<CourtFormProps> = ({ court, onSubmit, onClose }) => {
  const [form, setForm] = useState(() => getInitialForm(court));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 3) errs.name = 'Nombre mínimo 3 caracteres.';
    if (!form.surface.trim()) errs.surface = 'La superficie es obligatoria.';
    if (!Number.isFinite(form.capacity) || form.capacity < 2)
      errs.capacity = 'Capacidad mínima: 2 jugadores.';
    if (!Number.isFinite(form.pricePerHour) || form.pricePerHour <= 0)
      errs.pricePerHour = 'El precio debe ser mayor a 0.';
    if (form.imageUrl.trim() && !isValidHttpUrl(form.imageUrl.trim()))
      errs.imageUrl = 'Ingresa una URL válida (http:// o https://).';
    if (form.description.trim().length < 10)
      errs.description = 'Descripción mínima 10 caracteres.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked :
               name === 'capacity' || name === 'pricePerHour' ? Number(value) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...form,
        name: form.name.trim(),
        surface: form.surface.trim(),
        imageUrl: form.imageUrl.trim(),
        description: form.description.trim(),
      });
    }
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const trimmedImageUrl = form.imageUrl.trim();
  const hasPreview = trimmedImageUrl.length > 0 && isValidHttpUrl(trimmedImageUrl);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-title"
      onClick={handleOverlayClick}
    >
      <div className="modal">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Cerrar formulario"
        >
          <IconClose size={18} />
        </button>

        <div className="modal-header">
          <h2 id="form-title">{court ? 'Editar Cancha' : 'Nueva Cancha'}</h2>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Nombre *</label>
            <input
              id="name"
              name="name"
              placeholder="Ej: Cancha Delta Panorámica"
              className={errors.name ? 'input-error' : undefined}
              value={form.name}
              onChange={handleChange}
            />
            {errors.name && <span className="error" role="alert">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="surface">Superficie *</label>
            <select
              id="surface"
              name="surface"
              className={errors.surface ? 'input-error' : undefined}
              value={form.surface}
              onChange={handleChange}
            >
              <option value="">Seleccionar...</option>
              <option value="Cristal">Cristal</option>
              <option value="Césped artificial">Césped artificial</option>
              <option value="Hormigón poroso">Hormigón poroso</option>
              <option value="Moqueta">Moqueta</option>
            </select>
            {errors.surface && <span className="error" role="alert">{errors.surface}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="capacity">Capacidad (jugadores) *</label>
              <input
                type="number"
                id="capacity"
                name="capacity"
                className={errors.capacity ? 'input-error' : undefined}
                value={form.capacity}
                min={2}
                onChange={handleChange}
              />
              {errors.capacity && <span className="error" role="alert">{errors.capacity}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="pricePerHour">Precio/hora (Bs.) *</label>
              <input
                type="number"
                id="pricePerHour"
                name="pricePerHour"
                className={errors.pricePerHour ? 'input-error' : undefined}
                value={form.pricePerHour}
                min={1}
                onChange={handleChange}
              />
              {errors.pricePerHour && <span className="error" role="alert">{errors.pricePerHour}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="imageUrl">URL de imagen (opcional)</label>
            <input
              id="imageUrl"
              name="imageUrl"
              className={errors.imageUrl ? 'input-error' : undefined}
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://... (si se deja vacío se usa imagen por defecto)"
            />
            {errors.imageUrl && <span className="error" role="alert">{errors.imageUrl}</span>}
            {hasPreview && (
              <div className="image-preview-box">
                <img
                  src={trimmedImageUrl}
                  alt="Vista previa de la cancha"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== DEFAULT_COURT_IMAGE) img.src = DEFAULT_COURT_IMAGE;
                  }}
                />
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">Descripción *</label>
            <textarea
              id="description"
              name="description"
              className={errors.description ? 'input-error' : undefined}
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Describe iluminación, tipo de pared, techo o nivel recomendado..."
            />
            <span className="form-hint">{form.description.trim().length} caracteres (mínimo 10)</span>
            {errors.description && <span className="error" role="alert">{errors.description}</span>}
          </div>

          <div className="form-group checkbox">
            <input type="checkbox" id="available" name="available" checked={form.available} onChange={handleChange} />
            <label htmlFor="available">Disponible para nuevas reservas</label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {court ? 'Guardar cambios' : 'Crear cancha'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourtForm;
