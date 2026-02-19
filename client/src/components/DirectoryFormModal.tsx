
import * as React from 'react';
import DynamicIcon from './icons';
import { DirectoryItem } from '../types';
import StyledInput from './forms/StyledInput';
import Portal from './Portal';
import { HexColorPicker } from 'react-colorful';

interface DirectoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: { id?: string; name: string; color: string; }) => Promise<void>;
  currentItem: DirectoryItem | null;
  title: string;
}

const swatchColors = [
    '#EF4444', '#F97316', '#EAB308', '#22C55E', '#14B8A6', '#0EA5E9', 
    '#3B82F6', '#6366F1', '#A855F7', '#EC4899', '#6B7280', '#1E293B'
];
const defaultColor = '#6B7280';


const DirectoryFormModal: React.FC<DirectoryFormModalProps> = ({ isOpen, onClose, onSave, currentItem, title }) => {
  const [name, setName] = React.useState('');
  const [color, setColor] = React.useState(defaultColor);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setName(currentItem?.name || '');
      setColor(currentItem?.color || defaultColor);
      setIsSubmitting(false);
      setError(null);
    }
  }, [isOpen, currentItem]);

  React.useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      return () => {
        document.removeEventListener('keydown', handleEscKey);
      };
    }
  }, [isOpen, onClose]);

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
        await onSave({ id: currentItem?.id, name, color });
    } catch (err: any) {
        setError(err.message || 'Не удалось сохранить данные.');
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const labelClass = "block text-xs font-medium text-text-main dark:text-dark-text-main";
  const requiredSpan = <span className="text-red-500">*</span>;

  if (!isOpen) return null;

  return (
    <Portal>
      <div
        className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-modal p-4 transition-opacity duration-300 ease-in-out animate-fade-in"
        onClick={handleOverlayClick}
        role="dialog"
        aria-modal="true"
        aria-labelledby="directory-modal-title"
      >
        <div ref={modalRef} className="bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-xl p-6 w-full max-w-lg animate-scale-in">
          <div className="flex justify-between items-start mb-4">
            <h2 id="directory-modal-title" className="text-xl font-bold text-text-main dark:text-dark-text-main">{title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Закрыть модальное окно"
            >
              <DynamicIcon name="XMarkIcon" className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="directoryItemName" className={labelClass}>Название {requiredSpan}</label>
              <StyledInput 
                type="text" 
                id="directoryItemName" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
                autoFocus
                className="mt-1"
              />
            </div>

            <div>
               <label className={labelClass}>Цвет</label>
               <div className="mt-2 space-y-4">
                  <HexColorPicker color={color} onChange={setColor} />
                  <div>
                      <h4 className="text-xs font-medium text-text-secondary dark:text-dark-text-secondary mb-2">Основные цвета</h4>
                      <div className="flex flex-wrap gap-2">
                          {swatchColors.map(c => (
                              <button
                                  type="button"
                                  key={c}
                                  onClick={() => setColor(c)}
                                  className={`w-7 h-7 rounded-full cursor-pointer transition-transform duration-150 ease-in-out focus:outline-none 
                                      ${color.toLowerCase() === c.toLowerCase() ? 'ring-2 ring-offset-2 dark:ring-offset-dark-card-bg ring-teal-custom scale-110' : 'hover:scale-110'}`}
                                  style={{ backgroundColor: c }}
                                  aria-label={`Выбрать цвет ${c}`}
                              />
                          ))}
                      </div>
                  </div>
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-600 text-center bg-red-50 dark:bg-red-500/10 dark:text-red-400 p-3 rounded-md">{error}</div>
            )}


            <div className="pt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-gray-200 dark:border-dark-border">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="w-full sm:w-auto justify-center px-4 py-2 text-sm font-medium text-white bg-button-dark-bg hover:bg-button-dark-hover-bg dark:bg-slate-600 dark:hover:bg-slate-500 rounded-md shadow-sm disabled:opacity-50"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto justify-center px-4 py-2 text-sm font-medium text-white bg-teal-custom hover:bg-teal-hover border border-transparent rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-hover disabled:opacity-50 flex items-center"
              >
                {isSubmitting && <DynamicIcon name="CogIcon" className="w-4 h-4 mr-2 animate-spin" />}
                {isSubmitting ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
};

export default DirectoryFormModal;
