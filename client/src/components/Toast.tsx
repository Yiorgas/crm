
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { ToastMessage, ToastType } from '../contexts/ToastContext';
import DynamicIcon, { IconName } from './icons';

interface ToastProps {
  toast: ToastMessage;
  onRemove: (id: number) => void;
}

const toastConfig: Record<string, { icon: IconName; borderClass: string; iconClass: string }> = {
  success: { icon: 'CheckCircleIcon', borderClass: 'border-green-500', iconClass: 'text-green-500' },
  error: { icon: 'ExclamationTriangleIcon', borderClass: 'border-red-500', iconClass: 'text-red-500' },
  info: { icon: 'BellIcon', borderClass: 'border-blue-500', iconClass: 'text-blue-500' },
  warning: { icon: 'ExclamationTriangleIcon', borderClass: 'border-orange-500', iconClass: 'text-orange-500' },
};

const Toast: React.FC<ToastProps> = ({ toast, onRemove }) => {
  const [position, setPosition] = React.useState<{ top: number; left: number } | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  React.useLayoutEffect(() => {
    if (toast.ref?.current) {
      const rect = toast.ref.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + window.scrollY + 8, // 8px below the element
        left: rect.left + window.scrollX,
      });
    }
  }, [toast.ref]);
  
  // Use fallback to 'info' to prevent crashes if an invalid type is passed
  const config = toastConfig[toast.type] || toastConfig.info;

  const toastContent = (
    <div className={`
      bg-white rounded-lg shadow-lg p-3 flex items-start space-x-3 w-full max-w-sm 
      border-l-4 ${config.borderClass}
      transition-all duration-300 ease-in-out transform
      ${position ? 'opacity-100 translate-y-0' : 'animate-fade-in-right'}
    `}>
      <DynamicIcon name={config.icon} className={`w-5 h-5 flex-shrink-0 mt-0.5 ${config.iconClass}`} />
      <span className="text-sm font-medium text-text-main flex-grow">{toast.message}</span>
      <button onClick={() => onRemove(toast.id)} className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
        <DynamicIcon name="XMarkIcon" className="w-4 h-4" />
      </button>
    </div>
  );

  if (toast.ref && position) {
    return ReactDOM.createPortal(
      <div 
        style={{ top: `${position.top}px`, left: `${position.left}px` }}
        className="absolute z-toast transition-opacity duration-300 ease-in-out opacity-0 animate-fade-in-right"
      >
        {toastContent}
      </div>,
      document.body
    );
  }
  
  if (!toast.ref) {
      return toastContent;
  }

  return null; // Render nothing while calculating position
};

export default Toast;
