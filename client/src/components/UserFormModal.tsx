
import * as React from 'react';
import DynamicIcon from './icons';
import { Specialist, SpecialistRole, SpecialistStatus } from '../types';
import StyledInput from './forms/StyledInput';
import Portal from './Portal';
import StyledSelect from './forms/StyledSelect';

export interface SpecialistFormData {
  id?: string;
  name: string;
  email: string;
  login: string;
  phone: string;
  role: SpecialistRole;
  status: SpecialistStatus;
  password?: string;
}

interface SpecialistFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SpecialistFormData) => Promise<void>;
  currentSpecialist: Specialist | null;
}

const SpecialistFormModal: React.FC<SpecialistFormModalProps> = ({ isOpen, onClose, onSave, currentSpecialist }) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formData, setFormData] = React.useState<SpecialistFormData>({
    name: '',
    email: '',
    login: '',
    phone: '',
    role: SpecialistRole.Specialist,
    status: SpecialistStatus.Active,
    password: '',
  });
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [error, setError] = React.useState('');

  const modalRef = React.useRef<HTMLDivElement>(null);
  
  const isEditing = !!currentSpecialist;
  const title = isEditing ? 'Редактировать специалиста' : 'Добавить специалиста';

  React.useEffect(() => {
    if (isOpen) {
      if (currentSpecialist) {
        setFormData({
          id: currentSpecialist.id,
          name: currentSpecialist.specialist_name,
          email: currentSpecialist.specialist_email,
          login: currentSpecialist.specialist_login,
          phone: currentSpecialist.specialist_phone || '',
          role: currentSpecialist.specialist_role,
          status: currentSpecialist.specialist_status,
          password: '',
        });
      } else {
        // Reset for new specialist
        setFormData({
          name: '',
          email: '',
          login: '',
          phone: '',
          role: SpecialistRole.Specialist,
          status: SpecialistStatus.Active,
          password: '',
        });
      }
      setConfirmPassword('');
      setError('');
      setIsSubmitting(false);
    }
  }, [isOpen, currentSpecialist]);
  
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }
    if (!isEditing && !formData.password) {
        setError('Пароль обязателен для нового специалиста.');
        return;
    }
    setIsSubmitting(true);
    try {
      await onSave(formData);
    } catch (err: any) {
      setError(err.message || 'Произошла ошибка при сохранении.');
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
        aria-labelledby="specialist-form-modal-title"
      >
        <div ref={modalRef} className="bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
          <div className="flex justify-between items-start mb-4">
            <h2 id="specialist-form-modal-title" className="text-xl font-bold text-text-main dark:text-dark-text-main">{title}</h2>
            <button onClick={onClose} className="text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors" aria-label="Закрыть модальное окно">
              <DynamicIcon name="XMarkIcon" className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="name" className={labelClass}>Имя {requiredSpan}</label>
              <StyledInput type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="mt-1" required autoFocus />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>Email {requiredSpan}</label>
              <StyledInput type="email" id="email" name="email" value={formData.email} onChange={handleChange} className="mt-1" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="login" className={labelClass}>Логин {requiredSpan}</label>
                <StyledInput type="text" id="login" name="login" value={formData.login} onChange={handleChange} className="mt-1" required />
              </div>
              <div>
                <label htmlFor="phone" className={labelClass}>Телефон</label>
                <StyledInput type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="mt-1" placeholder="+7 (XXX) XXX-XX-XX" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                  <label htmlFor="role" className={labelClass}>Роль {requiredSpan}</label>
                  <StyledSelect id="role" name="role" value={formData.role} onChange={handleChange} className="mt-1" required>
                      {Object.values(SpecialistRole).map(role => <option key={role} value={role}>{role}</option>)}
                  </StyledSelect>
              </div>
              <div>
                  <label htmlFor="status" className={labelClass}>Статус {requiredSpan}</label>
                  <StyledSelect id="status" name="status" value={formData.status} onChange={handleChange} className="mt-1" required>
                      {Object.values(SpecialistStatus).map(status => <option key={status} value={status}>{status}</option>)}
                  </StyledSelect>
              </div>
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                  Пароль { !isEditing && requiredSpan }
              </label>
              <StyledInput 
                  type="password" 
                  id="password" 
                  name="password" 
                  value={formData.password}
                  onChange={handleChange}
                  className="mt-1"
                  required={!isEditing}
                  autoComplete="new-password"
              />
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                  Подтвердите пароль { !isEditing && requiredSpan }
              </label>
              <StyledInput 
                  type="password" 
                  id="confirmPassword" 
                  name="confirmPassword" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1"
                  required={!isEditing}
                  autoComplete="new-password"
              />
              { !isEditing ? 
                <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Пароль обязателен для нового специалиста.</p> :
                <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Оставьте поля пустыми, если не хотите изменять пароль.</p>
              }
            </div>

            {error && (
              <p className="text-sm text-red-600 text-center bg-red-50 dark:bg-red-500/10 dark:text-red-400 p-3 rounded-md">{error}</p>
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
                {isSubmitting ? 'Сохранение...' : (isEditing ? 'Сохранить изменения' : 'Создать специалиста')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
};

export default SpecialistFormModal;
