import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SEOHead from '../components/SEOHead';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconEye,
  IconEyeOff,
  IconLock,
  IconRacket,
  IconShield,
  IconUser,
} from '../components/Icons';

const LoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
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

  const handleFieldChange = (field: 'username' | 'password', value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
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
    }, 500);
  };

  return (
    <>
      <SEOHead title="Iniciar Sesión" description="Accede al sistema de gestión de canchas PadelCourt." />

      <main className="login-page" aria-labelledby="login-title">
        <div className="login-card">
          <Link to="/" className="login-back" aria-label="Volver al inicio">
            <IconArrowLeft size={14} /> Volver al inicio
          </Link>
          <div className="login-logo-wrap" aria-hidden="true">
            <IconRacket size={28} />
          </div>
          <h1 id="login-title">PadelCourt</h1>
          <p className="login-subtitle">Ingresa tus credenciales para gestionar tus reservas</p>

          {serverError && (
            <div className="alert-error" role="alert" aria-live="assertive">
              <span className="alert-error-body">
                <IconAlertTriangle size={16} />
                {serverError}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate aria-label="Formulario de inicio de sesión">
            <div className="form-group">
              <label htmlFor="username">Usuario</label>
              <div className="input-with-icon">
                <span className="input-icon-left">
                  <IconUser size={16} />
                </span>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Tu nombre de usuario"
                  className={errors.username ? 'input-error' : undefined}
                  value={form.username}
                  onChange={(e) => handleFieldChange('username', e.target.value)}
                  aria-required="true"
                  aria-describedby={errors.username ? 'username-error' : undefined}
                />
              </div>
              {errors.username && (
                <span id="username-error" className="error" role="alert">{errors.username}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <div className="input-with-icon has-right-btn">
                <span className="input-icon-left">
                  <IconLock size={16} />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={errors.password ? 'input-error' : undefined}
                  value={form.password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  aria-required="true"
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                </button>
              </div>
              {errors.password && (
                <span id="password-error" className="error" role="alert">{errors.password}</span>
              )}
            </div>

            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading && <span className="spinner" aria-hidden="true" />}
              {loading ? 'Verificando...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="login-footer-note">
            <IconShield size={15} />
            <span>Acceso protegido por roles de administrador y jugador</span>
          </div>
        </div>
      </main>
    </>
  );
};

export default LoginPage;
