import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useLocation } from '../context/LocationContext';

export const Toast = () => {
  const { toast } = useLocation();

  if (!toast) return null;

  const renderIcon = () => {
    switch (toast.type) {
      case 'info':
        return <Info size={18} className="toast-icon info" />;
      case 'error':
        return <AlertCircle size={18} className="toast-icon error" />;
      default:
        return <CheckCircle2 size={18} className="toast-icon success" />;
    }
  };

  return (
    <div className={`toast-container ${toast.type || 'success'}`}>
      {renderIcon()}
      <span className="toast-message">{toast.message}</span>
    </div>
  );
};
