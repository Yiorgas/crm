
import * as React from 'react';
import DynamicIcon from './icons';
import Portal from './Portal';
import StyledInput from './forms/StyledInput';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose }) => {
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const modalRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError('');
    }
  }, [isOpen]);

  React.useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Пожалуйста, заполните все поля.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Новые пароли не совпадают.');
      return;
    }
    if (newPassword.length < 6) {
        setError('Новый пароль должен быть не менее 6 символов.');
        return;
    }

    console.log('Password change submitted:', { currentPassword, newPassword });
    // In a real app, you would make an API call here.
    // If successful, close the modal.
    onClose();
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
        aria-labelledby="password-modal-title"
      >
        <div ref={modalRef} className="bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-xl p-6 w-full max-w-md animate-scale-in">
          <div className="flex justify-between items-start mb-4">
            <h2 id="password-modal-title" className="text-xl font-bold text-text-main dark:text-dark-text-main">Изменение пароля</h2>
            <button onClick={onClose} className="text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors" aria-label="Закрыть модальное окно">
              <DynamicIcon name="XMarkIcon" className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="currentPassword" className={labelClass}>Текущий пароль {requiredSpan}</label>
              <StyledInput
                type="password"
                id="currentPassword"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="mt-1"
                required
                autoFocus
                autoComplete="current-password"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className={labelClass}>Новый пароль {requiredSpan}</label>
              <StyledInput
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="mt-1"
                required
                autoComplete="new-password"
              />
            </div>

            <div>
              <label htmlFor="confirmNewPassword" className={labelClass}>Подтвердите новый пароль {requiredSpan}</label>
              <StyledInput
                type="password"
                id="confirmNewPassword"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="mt-1"
                required
                autoComplete="new-password"
              />
            </div>
            
            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}

            <div className="pt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-gray-200 dark:border-dark-border">
              <button type="button" onClick={onClose} className="w-full sm:w-auto justify-center px-4 py-2 text-sm font-medium text-white bg-button-dark-bg hover:bg-button-dark-hover-bg dark:bg-slate-600 dark:hover:bg-slate-500 rounded-md shadow-sm">
                Отмена
              </button>
              <button type="submit" className="w-full sm:w-auto justify-center px-4 py-2 text-sm font-medium text-white bg-teal-custom hover:bg-teal-hover border border-transparent rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-hover">
                Сохранить пароль
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
};

export default ChangePasswordModal;
