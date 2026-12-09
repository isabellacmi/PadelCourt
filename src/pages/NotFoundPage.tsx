import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { useAuth } from '../context/AuthContext';
import { IconArrowLeft, IconCourt, IconRacket } from '../components/Icons';

const NotFoundPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <SEOHead title="Página no encontrada" description="La página que buscas no existe en PadelCourt." />
      <main className="not-found" aria-labelledby="404-title">
        <div className="not-found-content">
          <div className="not-found-icon" aria-hidden="true">
            <IconRacket size={40} />
          </div>
          <h1 id="404-title">404</h1>
          <h2>Fuera de la pista</h2>
          <p>La ruta que buscas no existe o fue movida. Vuelve al club para continuar navegando.</p>
          <div className="not-found-actions">
            <Link to={isAuthenticated ? '/dashboard' : '/'} className="btn-primary">
              <IconArrowLeft size={15} />
              {isAuthenticated ? 'Ir al Dashboard' : 'Volver al inicio'}
            </Link>
            {isAuthenticated && (
              <Link to="/courts" className="btn-secondary">
                <IconCourt size={15} />
                Ver Canchas
              </Link>
            )}
          </div>
        </div>
      </main>
    </>
  );
};

export default NotFoundPage;
