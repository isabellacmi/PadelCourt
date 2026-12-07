import React, { useEffect, useState, useCallback } from 'react';
import Navbar from '../components/Navbar';
import SEOHead from '../components/SEOHead';
import CourtCard from '../components/CourtCard';
import CourtForm from '../components/CourtForm';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { courtsService } from '../services';
import type { Court } from '../interfaces';

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const IconInfo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="16" x2="12" y2="12"/>
    <line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
);

const CourtsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Court | null>(null);
  const [search, setSearch] = useState('');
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

  const handleDelete = async (id: number) => {
    if (!confirm('¿Seguro que deseas eliminar esta cancha?')) return;
    try {
      await courtsService.delete(id);
      load();
      setToast({ msg: 'Cancha eliminada.', type: 'error' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo eliminar la cancha.';
      setToast({ msg: message, type: 'error' });
    }
  };

  const filtered = courts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.surface.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <SEOHead title="Canchas" description="Gestión de canchas de pádel disponibles." />
      <Navbar />

      <main className="page-content" aria-labelledby="courts-title">
        <div className="page-header">
          <h1 id="courts-title">Canchas de Pádel</h1>
          {isAdmin && (
            <button
              className="btn-primary"
              onClick={() => { setEditing(null); setShowForm(true); }}
              aria-label="Agregar nueva cancha"
            >
              + Nueva Cancha
            </button>
          )}
        </div>

        <div className="search-bar">
          <label htmlFor="search-courts" className="sr-only">Buscar canchas</label>
          <input
            id="search-courts"
            type="search"
            placeholder="Buscar por nombre o superficie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar canchas"
          />
          <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)', paddingRight: '4px' }} aria-hidden="true">
            <IconSearch />
          </span>
        </div>

        {!isAdmin && (
          <div className="info-banner" role="note">
            <IconInfo />
            Como usuario, puedes visualizar las canchas. Solo administradores pueden crear, editar o eliminar.
          </div>
        )}

        {loading ? (
          <p className="loading" aria-live="polite">Cargando canchas...</p>
        ) : filtered.length === 0 ? (
          <p className="empty-state">No se encontraron canchas.</p>
        ) : (
          <div className="courts-grid" role="list" aria-label="Lista de canchas">
            {filtered.map((c) => (
              <div key={c.id} role="listitem">
                <CourtCard court={c} isAdmin={isAdmin} onEdit={handleEdit} onDelete={handleDelete} />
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

        {toast && (
          <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />
        )}
      </main>
    </>
  );
};

export default CourtsPage;
