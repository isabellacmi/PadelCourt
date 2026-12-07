import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SEOHead from '../components/SEOHead';

const IconRacket = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="7"/>
    <line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="7" y1="10" x2="13" y2="10"/>
    <line x1="10" y1="7" x2="10" y2="13"/>
  </svg>
);

const IconArrowLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/>
    <polyline points="12 19 5 12 12 5"/>
  </svg>
);

const LoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.username.trim()) errs.username = 'El usuario es obligatorio.';
    if (!form.password || form.password.length < 6) errs.password = 'Contraseña mínimo 6 caracteres.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    timeoutRef.current = window.setTimeout(() => {
      const ok = login(form.username, form.password);
      if (ok) {
        navigate('/dashboard', { replace: true });
      } else {
        setServerError('Usuario o contraseña incorrectos.');
      }
      setLoading(false);
      timeoutRef.current = null;
    }, 600);
  };

  return (
    <>
      <SEOHead title="Iniciar Sesión" description="Accede al sistema de gestión de canchas PadelCourt." />

      <main className="login-page" aria-labelledby="login-title">
        <div className="login-card">
          <Link to="/" className="login-back" aria-label="Volver al inicio">
            <IconArrowLeft /> Volver al inicio
          </Link>
          <div className="login-logo-wrap" aria-hidden="true">
            <IconRacket />
          </div>
          <h1 id="login-title">PadelCourt</h1>
          <p className="login-subtitle">Ingresa tus credenciales para continuar</p>

          {serverError && (
            <div className="alert-error" role="alert" aria-live="assertive">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate aria-label="Formulario de inicio de sesión">
            <div className="form-group">
              <label htmlFor="username">Usuario</label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                aria-required="true"
                aria-describedby={errors.username ? 'username-error' : undefined}
              />
              {errors.username && (
                <span id="username-error" className="error" role="alert">{errors.username}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                aria-required="true"
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              {errors.password && (
                <span id="password-error" className="error" role="alert">{errors.password}</span>
              )}
            </div>

            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading ? 'Verificando...' : 'Iniciar sesión'}
            </button>
          </form>

          {/* <div className="login-hints">
            <p><strong>Admin:</strong> admin / admin123</p>
            <p><strong>Usuario:</strong> user / user123</p>
          </div> */}
        </div>
      </main>
    </>
  );
};

export default LoginPage;
