import * as React from 'react';
import Portal from './Portal';
import DynamicIcon, { IconName } from './icons';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  type?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ 
  isOpen, onClose, onConfirm, title, message, 
  confirmLabel = 'Подтвердить', cancelLabel = 'Отмена', 
  type = 'info', isLoading = false 
}) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
      if (e.target === e.currentTarget && !isLoading) onClose();
  };

  let iconName: IconName = 'ExclamationTriangleIcon';
  let colorClass = 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300';
  let btnClass = 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500';

  if (type === 'danger') {
      iconName = 'ExclamationTriangleIcon';
      colorClass = 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300';
      btnClass = 'bg-red-600 hover:bg-red-700 focus:ring-red-500';
  } else if (type === 'warning') {
      iconName = 'ExclamationTriangleIcon';
      colorClass = 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-300';
      btnClass = 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500';
  } else {
      iconName = 'BellIcon';
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-black/70 transition-opacity" aria-hidden="true" onClick={!isLoading ? onClose : undefined}></div>
          <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
          
          <div className="inline-block align-bottom bg-white dark:bg-dark-card-bg rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full animate-scale-in">
            <div className="bg-white dark:bg-dark-card-bg px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="sm:flex sm:items-start">
                <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${colorClass} sm:mx-0 sm:h-10 sm:w-10`}>
                  <DynamicIcon name={iconName} className="h-6 w-6" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                  <h3 className="text-lg leading-6 font-medium text-text-main dark:text-dark-text-main" id="modal-title">
                    {title}
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                      {message}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse border-t dark:border-slate-700">
              <button 
                type="button" 
                disabled={isLoading}
                className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white ${btnClass} focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 transition-colors`}
                onClick={onConfirm}
              >
                {isLoading && <DynamicIcon name="CogIcon" className="w-4 h-4 mr-2 animate-spin" />}
                {isLoading ? 'Обработка...' : confirmLabel}
              </button>
              <button 
                type="button" 
                disabled={isLoading}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-slate-600 shadow-sm px-4 py-2 bg-white dark:bg-slate-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-custom sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors"
                onClick={onClose}
              >
                {cancelLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default ConfirmModal;