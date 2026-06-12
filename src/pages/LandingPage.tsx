import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

const IconRacket = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="7"/>
    <line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="7" y1="10" x2="13" y2="10"/>
    <line x1="10" y1="7" x2="10" y2="13"/>
  </svg>
);

const IconRacketLarge = () => (
  <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="7"/>
    <line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="7" y1="10" x2="13" y2="10"/>
    <line x1="10" y1="7" x2="10" y2="13"/>
  </svg>
);

const IconCourt = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <line x1="12" y1="3" x2="12" y2="21"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
  </svg>
);

const IconCalendar = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const IconShield = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const IconGlobe = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);

const LandingPage: React.FC = () => {
  const features = [
    { Icon: IconCourt, title: 'Gestión de Canchas', desc: 'Administra todas tus canchas, superficies y disponibilidad en un solo lugar.' },
    { Icon: IconCalendar, title: 'Sistema de Reservas', desc: 'Gestiona reservas fácilmente con control de horarios y precios automáticos.' },
    { Icon: IconShield, title: 'Control de Acceso', desc: 'Roles diferenciados para administradores y usuarios con rutas protegidas.' },
    { Icon: IconGlobe, title: 'Eventos en Vivo', desc: 'Consulta eventos deportivos en tiempo real integrados desde una API pública.' },
  ];

  return (
    <>
      <SEOHead
        title="Inicio"
        description="PadelCourt - Sistema profesional de gestión de canchas de pádel. Reserva tu cancha hoy."
        ogTitle="PadelCourt - Gestión de Canchas de Pádel"
      />

      <div className="landing">
        <header className="landing-header">
          <nav className="landing-nav" aria-label="Navegación de inicio">
            <Link to="/" className="landing-logo">
              <IconRacket />
              PadelCourt
            </Link>
            <Link to="/login" className="btn-primary">Iniciar Sesión</Link>
          </nav>
        </header>

        <main>
          <section className="hero-section" aria-labelledby="hero-title">
            <div className="hero-content">
              <span className="hero-eyebrow">Sistema de gestión profesional</span>
              <h1 id="hero-title">Gestiona tu Cancha de <em>Pádel</em> con Facilidad</h1>
              <p className="hero-subtitle">
                Plataforma integral para administrar reservas, canchas y eventos de pádel.
                Rápido, intuitivo y accesible.
              </p>
              <div className="hero-actions">
                <Link to="/login" className="btn-hero-primary">
                  Comenzar ahora
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </Link>
                <a href="#features" className="btn-hero-secondary">
                  Conocer más
                </a>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="court-illustration">
                <div className="court-box">
                  <IconRacketLarge />
                </div>
              </div>
            </div>
          </section>

          <section id="features" className="features-section" aria-labelledby="features-title">
            <h2 id="features-title">¿Por qué PadelCourt?</h2>
            <p className="features-subtitle">Todo lo que necesitas para gestionar tu club en un solo lugar</p>
            <div className="features-grid">
              {features.map(({ Icon, title, desc }) => (
                <article key={title} className="feature-card">
                  <div className="feature-icon-wrap" aria-hidden="true">
                    <Icon />
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
          </section>

          {/* <section className="cta-section" aria-labelledby="cta-title">
            <h2 id="cta-title">Listo para empezar</h2>
            <p>
              Accede con <code>admin / admin123</code> o <code>user / user123</code>
            </p>
            <Link to="/login" className="btn-primary btn-large">
              Ingresar al Sistema
            </Link>
          </section> */}
        </main>

        <footer className="landing-footer">
          <p>© 2025 PadelCourt · Sistema de Gestión de Canchas · Tecnologías Web II</p>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;
