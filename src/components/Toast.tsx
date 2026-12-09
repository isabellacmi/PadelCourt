import React, { useEffect } from 'react';
import { IconAlertTriangle, IconCheckCircle, IconClose, IconInfo } from './Icons';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3800);
    return () => clearTimeout(t);
  }, [onClose]);

  const Icon =
    type === 'success'
      ? IconCheckCircle
      : type === 'error'
        ? IconAlertTriangle
        : IconInfo;

  return (
    <div className={`toast toast-${type}`} role="alert" aria-live="assertive">
      <span className="toast-icon">
        <Icon size={18} />
      </span>
      <span className="toast-message">{message}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Cerrar notificación">
        <IconClose size={15} />
      </button>
      <span className="toast-progress" aria-hidden="true" />
    </div>
  );
};

export default Toast;
