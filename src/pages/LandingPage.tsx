import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { useAuth } from '../context/AuthContext';
import {
  IconArrowRight,
  IconCalendar,
  IconCheckCircle,
  IconClock,
  IconCourt,
  IconGlobe,
  IconRacket,
  IconShield,
} from '../components/Icons';

const PadelCourtBlueprint: React.FC = () => (
  <svg
    className="court-blueprint-svg"
    viewBox="0 0 260 300"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Outer glass walls */}
    <rect x="14" y="14" width="232" height="272" rx="10" stroke="rgba(201,168,76,0.7)" strokeWidth="2.5" />
    {/* Inner court surface highlight */}
    <rect x="22" y="22" width="216" height="256" rx="6" fill="rgba(46,125,82,0.22)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
    {/* Service lines */}
    <line x1="22" y1="86" x2="238" y2="86" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
    <line x1="22" y1="214" x2="238" y2="214" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
    {/* Center service divider */}
    <line x1="130" y1="86" x2="130" y2="214" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
    {/* Center net */}
    <line x1="10" y1="150" x2="250" y2="150" stroke="#E2C97E" strokeWidth="3" strokeDasharray="6 4" />
    <circle cx="10" cy="150" r="4" fill="#C9A84C" />
    <circle cx="250" cy="150" r="4" fill="#C9A84C" />
    {/* Ball trajectory arc */}
    <path d="M72 232 Q132 150 186 64" stroke="rgba(226,201,126,0.55)" strokeWidth="1.8" strokeDasharray="4 5" />
    {/* Padel ball */}
    <circle cx="186" cy="64" r="8" fill="#C9A84C" />
    <circle cx="186" cy="64" r="14" stroke="rgba(201,168,76,0.4)" strokeWidth="1.5" />
    {/* Player markers */}
    <circle cx="72" cy="232" r="5" fill="#FFFFFF" fillOpacity="0.85" />
    <circle cx="188" cy="232" r="5" fill="#FFFFFF" fillOpacity="0.45" />
    <circle cx="76" cy="68" r="5" fill="#FFFFFF" fillOpacity="0.45" />
  </svg>
);

const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const primaryDestination = isAuthenticated ? '/dashboard' : '/login';

  const features = [
    {
      Icon: IconCourt,
      title: 'Gestión de Canchas',
      desc: 'Controla superficies, capacidad, tarifas por hora y disponibilidad en tiempo real desde un solo panel.',
    },
    {
      Icon: IconCalendar,
      title: 'Reservas sin Conflictos',
      desc: 'Validación automática de horarios solapados, cálculo instantáneo de precio y cancelación en un clic.',
    },
    {
      Icon: IconShield,
      title: 'Control de Acceso',
      desc: 'Experiencia diferenciada para administradores del club y jugadores con rutas protegidas.',
    },
    {
      Icon: IconGlobe,
      title: 'Eventos Deportivos',
      desc: 'Explora torneos y resultados deportivos actualizados mediante integración con TheSportsDB.',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Explora las canchas',
      desc: 'Filtra por superficie, disponibilidad o tarifa por hora para encontrar la pista ideal.',
    },
    {
      num: '02',
      title: 'Elige fecha y horario',
      desc: 'Consulta los horarios ya ocupados ese día y selecciona la duración con cálculo inmediato.',
    },
    {
      num: '03',
      title: 'Confirma y juega',
      desc: 'Recibe confirmación instantánea y administra tus reservas activas desde tu panel personal.',
    },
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
              <IconRacket size={26} />
              PadelCourt
            </Link>

            <div className="landing-nav-links">
              <a href="#como-funciona" className="landing-nav-link">Cómo funciona</a>
              <a href="#features" className="landing-nav-link">Beneficios</a>
            </div>

            <Link to={primaryDestination} className="btn-gold">
              {isAuthenticated ? 'Ir al Dashboard' : 'Iniciar Sesión'}
              <IconArrowRight size={15} />
            </Link>
          </nav>
        </header>

        <main>
          <section className="hero-section" aria-labelledby="hero-title">
            <div className="hero-content">
              <span className="hero-eyebrow">Club &amp; Gestión Deportiva</span>
              <h1 id="hero-title">
                Gestiona tus Canchas de <em>Pádel</em> con Precisión
              </h1>
              <p className="hero-subtitle">
                Plataforma integral para administrar pistas, horarios sin solapamientos y eventos deportivos.
                Diseñada para clubes modernos y jugadores exigentes.
              </p>
              <div className="hero-actions">
                <Link to={primaryDestination} className="btn-hero-primary">
                  {isAuthenticated ? 'Abrir mi panel' : 'Comenzar ahora'}
                  <IconArrowRight size={16} />
                </Link>
                <a href="#como-funciona" className="btn-hero-secondary">
                  Cómo funciona
                </a>
              </div>

              <div className="hero-metrics" aria-label="Indicadores de la plataforma">
                <div>
                  <p className="hero-metric-val">0%</p>
                  <p className="hero-metric-lbl">Reservas duplicadas</p>
                </div>
                <div>
                  <p className="hero-metric-val">&lt; 30s</p>
                  <p className="hero-metric-lbl">Para confirmar pista</p>
                </div>
                <div>
                  <p className="hero-metric-val">24/7</p>
                  <p className="hero-metric-lbl">Disponibilidad online</p>
                </div>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="court-blueprint">
                <PadelCourtBlueprint />
              </div>

              <div className="hero-float-card top">
                <div className="hero-float-icon">
                  <IconCheckCircle size={18} />
                </div>
                <div>
                  <strong>Cancha Alfa · Cristal</strong>
                  <span>Disponible ahora · Bs. 80/hr</span>
                </div>
              </div>

              <div className="hero-float-card bottom">
                <div className="hero-float-icon gold">
                  <IconClock size={18} />
                </div>
                <div>
                  <strong>Reserva confirmada</strong>
                  <span>18:00 – 19:30 · Sin conflictos</span>
                </div>
              </div>
            </div>
          </section>

          <section id="como-funciona" className="steps-section" aria-labelledby="steps-title">
            <div className="section-centered">
              <h2 id="steps-title">Reserva tu pista en 3 pasos</h2>
              <p>Un flujo rápido y transparente desde la búsqueda hasta el primer saque</p>
              <div className="steps-grid">
                {steps.map((step) => (
                  <article key={step.num} className="step-card">
                    <div className="step-number">{step.num}</div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="features" className="features-section" aria-labelledby="features-title">
            <h2 id="features-title">¿Por qué PadelCourt?</h2>
            <p className="features-subtitle">Todo lo que necesitas para administrar tu club en un solo lugar</p>
            <div className="features-grid">
              {features.map(({ Icon, title, desc }) => (
                <article key={title} className="feature-card">
                  <div className="feature-icon-wrap" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="cta-band" aria-labelledby="cta-title">
            <div className="cta-band-card">
              <div className="cta-band-copy">
                <h2 id="cta-title">¿Listo para entrar a la pista?</h2>
                <p>
                  Accede a tu cuenta para consultar disponibilidad en tiempo real, reservar tu horario o gestionar las canchas del club.
                </p>
              </div>
              <Link to={primaryDestination} className="btn-gold btn-large">
                {isAuthenticated ? 'Ir al Dashboard' : 'Ingresar al Sistema'}
                <IconArrowRight size={16} />
              </Link>
            </div>
          </section>
        </main>

        <footer className="landing-footer">
          <div className="landing-footer-inner">
            <span>© 2026 PadelCourt · Sistema de Gestión de Canchas</span>
            <span>Tecnologías Web II</span>
          </div>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;
