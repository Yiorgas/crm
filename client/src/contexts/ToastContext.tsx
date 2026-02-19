
import * as React from 'react';
import Toast from '../components/Toast';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
  ref?: React.RefObject<HTMLElement>; // Optional ref for positioning
}

interface ToastContextType {
  addToast: (message: string, type: ToastType, ref?: React.RefObject<HTMLElement>) => void;
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const addToast = React.useCallback((message: string, type: ToastType, ref?: React.RefObject<HTMLElement>) => {
    const id = Date.now() + Math.random();
    setToasts(prevToasts => [...prevToasts, { id, message, type, ref }]);
  }, []);

  const removeToast = React.useCallback((id: number) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
  }, []);
  
  const globalToasts = toasts.filter(t => !t.ref);
  const targetedToasts = toasts.filter(t => t.ref);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Container for global toasts */}
      <div className="fixed top-6 right-6 z-toast w-full max-w-sm space-y-3">
        {globalToasts.map(toast => (
          <Toast key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
       {/* Targeted toasts will be rendered via portal by the Toast component itself */}
      {targetedToasts.map(toast => (
          <Toast key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
