import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import CourtCard from '../components/CourtCard';
import CourtForm from '../components/CourtForm';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { courtsService } from '../services';
import type { Court } from '../interfaces';
import {
  IconClose,
  IconCourt,
  IconInfo,
  IconPlus,
  IconSearch,
} from '../components/Icons';

type AvailabilityFilter = 'all' | 'available' | 'unavailable';
type SortOption = 'name' | 'price-asc' | 'price-desc';

const CourtsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Court | null>(null);
  const [courtToDelete, setCourtToDelete] = useState<Court | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AvailabilityFilter>('all');
  const [surfaceFilter, setSurfaceFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = useCallback(() => {
    courtsService
      .getAll()
      .then((data) => {
        setCourts(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setToast({ msg: 'No se pudieron cargar las canchas.', type: 'error' });
      });
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data: Omit<Court, 'id'>) => {
    try {
      await courtsService.create(data);
      load();
      setShowForm(false);
      setToast({ msg: 'Cancha creada exitosamente.', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear la cancha.';
      setToast({ msg: message, type: 'error' });
    }
  };

  const handleEdit = (court: Court) => {
    setEditing(court);
    setShowForm(true);
  };

  const handleUpdate = async (data: Omit<Court, 'id'>) => {
    if (!editing) return;
    try {
      await courtsService.update(editing.id, data);
      load();
      setShowForm(false);
      setEditing(null);
      setToast({ msg: 'Cancha actualizada correctamente.', type: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo actualizar la cancha.';
      setToast({ msg: message, type: 'error' });
    }
  };

  const confirmDelete = async () => {
    if (!courtToDelete) return;
    try {
      await courtsService.delete(courtToDelete.id);
      load();
      setToast({ msg: `Cancha "${courtToDelete.name}" eliminada.`, type: 'error' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo eliminar la cancha.';
      setToast({ msg: message, type: 'error' });
    } finally {
      setCourtToDelete(null);
    }
  };

  const surfaces = useMemo(
    () => Array.from(new Set(courts.map((c) => c.surface))).sort(),
    [courts]
  );

  const counts = useMemo(
    () => ({
      all: courts.length,
      available: courts.filter((c) => c.available).length,
      unavailable: courts.filter((c) => !c.available).length,
    }),
    [courts]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return courts
      .filter((c) => {
        if (statusFilter === 'available' && !c.available) return false;
        if (statusFilter === 'unavailable' && c.available) return false;
        if (surfaceFilter !== 'all' && c.surface !== surfaceFilter) return false;
        if (!term) return true;
        return (
          c.name.toLowerCase().includes(term) ||
          c.surface.toLowerCase().includes(term) ||
          c.description.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.pricePerHour - b.pricePerHour;
        if (sortBy === 'price-desc') return b.pricePerHour - a.pricePerHour;
        return a.name.localeCompare(b.name);
      });
  }, [courts, search, statusFilter, surfaceFilter, sortBy]);

  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'all' || surfaceFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setSurfaceFilter('all');
    setSortBy('name');
  };

  return (
    <>
      <SEOHead title="Canchas" description="Gestión de canchas de pádel disponibles." />
      <Navbar />

      <main className="page-content" aria-labelledby="courts-title">
        <div className="page-header">
          <div className="page-header-copy">
            <span className="page-eyebrow">Catálogo del club</span>
            <h1 id="courts-title">Canchas de Pádel</h1>
            <p className="page-subtitle">
              {counts.available} de {counts.all} pistas disponibles para reserva inmediata.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => { setEditing(null); setShowForm(true); }}
              aria-label="Agregar nueva cancha"
            >
              <IconPlus size={16} />
              Nueva Cancha
            </button>
          )}
        </div>

        <section className="toolbar" aria-label="Filtros y búsqueda de canchas">
          <div className="toolbar-row">
            <div className="search-input-wrap">
              <label htmlFor="search-courts" className="sr-only">Buscar canchas</label>
              <span className="search-input-icon">
                <IconSearch size={16} />
              </span>
              <input
                id="search-courts"
                type="search"
                placeholder="Buscar por nombre, superficie o descripción..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Buscar canchas"
              />
              {search && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearch('')}
                  aria-label="Limpiar búsqueda"
                >
                  <IconClose size={14} />
                </button>
              )}
            </div>

            <select
              className="toolbar-select"
              aria-label="Filtrar por superficie"
              value={surfaceFilter}
              onChange={(e) => setSurfaceFilter(e.target.value)}
            >
              <option value="all">Todas las superficies</option>
              {surfaces.map((surface) => (
                <option key={surface} value={surface}>{surface}</option>
              ))}
            </select>

            <select
              className="toolbar-select"
              aria-label="Ordenar canchas"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="name">Ordenar: Nombre (A–Z)</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
            </select>
          </div>

          <div className="filter-chips" role="group" aria-label="Filtrar por disponibilidad">
            <button
              type="button"
              className={`chip ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              Todas <span className="chip-count">{counts.all}</span>
            </button>
            <button
              type="button"
              className={`chip ${statusFilter === 'available' ? 'active' : ''}`}
              onClick={() => setStatusFilter('available')}
            >
              Disponibles <span className="chip-count">{counts.available}</span>
            </button>
            <button
              type="button"
              className={`chip ${statusFilter === 'unavailable' ? 'active' : ''}`}
              onClick={() => setStatusFilter('unavailable')}
            >
              No disponibles <span className="chip-count">{counts.unavailable}</span>
            </button>
          </div>
        </section>

        {!isAdmin && (
          <div className="info-banner" role="note">
            <IconInfo size={16} />
            Explora nuestras pistas y pulsa «Reservar esta cancha» para agendar tu horario directamente.
          </div>
        )}

        {loading ? (
          <div className="courts-grid" aria-live="polite" aria-label="Cargando canchas">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-media" />
                <div className="skeleton-body">
                  <div className="skeleton-line short" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line medium" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state-box">
            <div className="empty-state-icon">
              <IconCourt size={26} />
            </div>
            <h3>No se encontraron canchas</h3>
            <p>
              {hasActiveFilters
                ? 'Prueba ajustando o limpiando los filtros aplicados para ver más resultados.'
                : 'Aún no hay canchas registradas en el club.'}
            </p>
            {hasActiveFilters && (
              <button type="button" className="btn-secondary" onClick={clearFilters}>
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="courts-grid" role="list" aria-label="Lista de canchas">
            {filtered.map((c) => (
              <div key={c.id} role="listitem">
                <CourtCard
                  court={c}
                  isAdmin={isAdmin}
                  onEdit={handleEdit}
                  onDelete={(court) => setCourtToDelete(court)}
                />
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <CourtForm
            key={editing?.id ?? 'new'}
            court={editing}
            onSubmit={editing ? handleUpdate : handleCreate}
            onClose={() => { setShowForm(false); setEditing(null); }}
          />
        )}

        {courtToDelete && (
          <ConfirmModal
            title={`¿Eliminar ${courtToDelete.name}?`}
            description="Esta acción quitará la cancha del catálogo del club y no se puede deshacer."
            confirmLabel="Sí, eliminar"
            onConfirm={confirmDelete}
            onCancel={() => setCourtToDelete(null)}
          />
        )}

        {toast && (
          <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />
        )}
      </main>
    </>
  );
};

export default CourtsPage;
