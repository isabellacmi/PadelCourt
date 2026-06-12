import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`} role="alert" aria-live="assertive">
      <span>{message}</span>
      <button onClick={onClose} aria-label="Cerrar notificación">✕</button>
    </div>
  );
};

export default Toast;
