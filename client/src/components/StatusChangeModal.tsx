import * as React from 'react';
import Portal from './Portal';
import DynamicIcon from './icons';
import { DirectoryItem } from '../types';
import StyledSelect from './forms/StyledSelect';

interface StatusChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (statusId: string) => Promise<void>;
  statuses: DirectoryItem[];
  itemCount: number;
}

const StatusChangeModal: React.FC<StatusChangeModalProps> = ({ 
  isOpen, onClose, onConfirm, statuses, itemCount 
}) => {
  const [selectedStatusId, setSelectedStatusId] = React.useState<string>('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const modalRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
      if (isOpen) {
          setSelectedStatusId(statuses[0]?.id || '');
          setIsSubmitting(false);
      }
  }, [isOpen, statuses]);

  const handleOverlayClick = (e: React.MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node) && !isSubmitting) {
          onClose();
      }
  };

  const handleSubmit = async () => {
      if (!selectedStatusId) return;
      setIsSubmitting(true);
      await onConfirm(selectedStatusId);
      setIsSubmitting(false);
  };

  if (!isOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] overflow-y-auto" aria-labelledby="status-modal-title" role="dialog" aria-modal="true">
        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-black/70 transition-opacity" aria-hidden="true" onClick={handleOverlayClick}></div>
          <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
          
          <div ref={modalRef} className="inline-block align-bottom bg-white dark:bg-dark-card-bg rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md w-full animate-scale-in">
            <div className="bg-white dark:bg-dark-card-bg px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 sm:mx-0 sm:h-10 sm:w-10">
                  <DynamicIcon name="PencilIcon" className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                  <h3 className="text-lg leading-6 font-medium text-text-main dark:text-dark-text-main" id="status-modal-title">
                    Смена статуса
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-4">
                      Выберите новый статус для выбранных заявок ({itemCount} шт.).
                    </p>
                    <StyledSelect 
                        value={selectedStatusId} 
                        onChange={(e) => setSelectedStatusId(e.target.value)}
                        disabled={isSubmitting}
                    >
                        {statuses.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </StyledSelect>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse border-t dark:border-slate-700">
              <button 
                type="button" 
                disabled={isSubmitting || !selectedStatusId}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 transition-colors"
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                    <>
                        <DynamicIcon name="CogIcon" className="w-4 h-4 mr-2 animate-spin" />
                        Сохранение...
                    </>
                ) : 'Применить'}
              </button>
              <button 
                type="button" 
                disabled={isSubmitting}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-slate-600 shadow-sm px-4 py-2 bg-white dark:bg-slate-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-custom sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors"
                onClick={onClose}
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default StatusChangeModal;