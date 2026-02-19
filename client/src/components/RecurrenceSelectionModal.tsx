
import * as React from 'react';
import Portal from './Portal';
import DynamicIcon from './icons';

interface RecurrenceSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (mode: 'single' | 'series') => void;
}

const RecurrenceSelectionModal: React.FC<RecurrenceSelectionModalProps> = ({ isOpen, onClose, onSelect }) => {
    const modalRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscKey);
            return () => document.removeEventListener('keydown', handleEscKey);
        }
    }, [isOpen, onClose]);

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <Portal>
            <div 
                className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-modal-nested p-4 animate-fade-in"
                onClick={handleOverlayClick}
            >
                <div ref={modalRef} className="bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-xl p-6 w-full max-w-md animate-scale-in">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-bold text-text-main dark:text-dark-text-main">Редактирование повтора</h3>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200">
                            <DynamicIcon name="XMarkIcon" className="w-6 h-6" />
                        </button>
                    </div>
                    
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-6">
                        Это повторяющаяся задача. Как вы хотите применить изменения?
                    </p>

                    <div className="space-y-3">
                        <button 
                            onClick={() => onSelect('single')}
                            className="w-full flex items-center p-3 border border-gray-200 dark:border-dark-border rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors group"
                        >
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full mr-3 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50">
                                <DynamicIcon name="CalendarIcon" className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="text-left">
                                <div className="font-semibold text-text-main dark:text-dark-text-main">Только это событие</div>
                                <div className="text-xs text-text-secondary dark:text-dark-text-secondary">Создаст исключение на эту дату.</div>
                            </div>
                        </button>

                        <button 
                            onClick={() => onSelect('series')}
                            className="w-full flex items-center p-3 border border-gray-200 dark:border-dark-border rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors group"
                        >
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full mr-3 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50">
                                <DynamicIcon name="DocumentDuplicateIcon" className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div className="text-left">
                                <div className="font-semibold text-text-main dark:text-dark-text-main">Всю серию</div>
                                <div className="text-xs text-text-secondary dark:text-dark-text-secondary">Изменит настройки и расписание для всех повторений.</div>
                            </div>
                        </button>
                    </div>
                    
                    <div className="mt-6 flex justify-end">
                        <button onClick={onClose} className="text-sm text-text-secondary hover:text-text-main">Отмена</button>
                    </div>
                </div>
            </div>
        </Portal>
    );
};

export default RecurrenceSelectionModal;
