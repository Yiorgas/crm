
import * as React from 'react';
import Portal from './Portal';
import DynamicIcon from './icons';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const Drawer: React.FC<DrawerProps> = ({ isOpen, onClose, title, children, footer }) => {
  const [isClosing, setIsClosing] = React.useState(false);
  const drawerRef = React.useRef<HTMLDivElement>(null);

  const handleClose = React.useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300); // Match transition duration
  }, [onClose]);

  React.useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
      document.addEventListener('keydown', handleEscKey);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, handleClose]);

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
      handleClose();
    }
  };

  if (!isOpen && !isClosing) return null;

  return (
    <Portal>
      <div 
        className={`fixed inset-0 z-modal flex justify-end transition-opacity duration-300 ${isOpen && !isClosing ? 'bg-black/50 opacity-100' : 'bg-black/0 opacity-0 pointer-events-none'}`}
        onClick={handleOverlayClick}
      >
        <div
          ref={drawerRef}
          className={`w-full max-w-sm bg-card-bg dark:bg-dark-card-bg h-full shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${isOpen && !isClosing ? 'translate-x-0' : 'translate-x-full'}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-dark-border">
            <h2 className="text-lg font-semibold text-text-main dark:text-dark-text-main">{title}</h2>
            <button 
              onClick={handleClose}
              className="p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            >
              <DynamicIcon name="XMarkIcon" className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="border-t border-gray-200 dark:border-dark-border p-4 bg-gray-50 dark:bg-slate-800">
              {footer}
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
};

export default Drawer;
