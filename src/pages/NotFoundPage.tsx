import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

const IconRacket = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="7"/>
    <line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="7" y1="10" x2="13" y2="10"/>
    <line x1="10" y1="7" x2="10" y2="13"/>
  </svg>
);

const NotFoundPage: React.FC = () => (
  <>
    <SEOHead title="Página no encontrada" description="La página que buscas no existe en PadelCourt." />
    <main className="not-found" aria-labelledby="404-title">
      <div className="not-found-content">
        <div className="not-found-icon" aria-hidden="true">
          <IconRacket />
        </div>
        <h1 id="404-title">404</h1>
        <h2>Página no encontrada</h2>
        <p>La ruta que buscas no existe o fue movida.</p>
        <Link to="/" className="btn-primary">← Volver al inicio</Link>
      </div>
    </main>
  </>
);

export default NotFoundPage;
