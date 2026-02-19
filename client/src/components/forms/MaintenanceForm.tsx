
import * as React from 'react';
import { MaintenanceTaskItem, MaintenanceStatus, RecurrenceType, DirectoryItem, EquipmentItem, SpecialistItem } from '../../types';
import StyledInput from './StyledInput';
import StyledSelect from './StyledSelect';
import DatePickerInput from '../DatePickerInput';

interface MaintenanceFormProps {
    formData: MaintenanceTaskItem | Partial<MaintenanceTaskItem>;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onDateChange: (name: string, date: Date | null) => void;
    categories: DirectoryItem[];
    equipmentList: EquipmentItem[];
    specialists: SpecialistItem[];
    mode: 'view' | 'edit' | 'new';
}

const MaintenanceForm: React.FC<MaintenanceFormProps> = ({ 
    formData, 
    onChange, 
    onDateChange, 
    categories, 
    equipmentList, 
    specialists, 
    mode 
}) => {
    const labelClass = "block text-xs font-medium text-text-main dark:text-dark-text-main";
    const requiredSpan = <span className="text-red-500 ml-1">*</span>;
    const isDisabled = mode === 'view';
    
    const hasRecurrence = formData.recurrence_type && formData.recurrence_type !== RecurrenceType.None;
    const getStatusOptions = () => Object.values(MaintenanceStatus).map(s => <option key={s} value={s}>{s}</option>);

    return (
        <>
            <div className="md:col-span-2">
                <label htmlFor="title" className={labelClass}>Название работ{!isDisabled && requiredSpan}</label>
                <StyledInput 
                    name="title" 
                    value={formData.title || ''} 
                    onChange={onChange} 
                    required={!isDisabled} 
                    disabled={isDisabled}
                    autoFocus={mode !== 'view'}
                />
            </div>
            <div>
                <label htmlFor="category_id" className={labelClass}>Категория{!isDisabled && requiredSpan}</label>
                <StyledSelect name="category_id" value={formData.category_id || ''} onChange={onChange} required={!isDisabled} disabled={isDisabled}>
                    <option value="" disabled>Выберите...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </StyledSelect>
            </div>
            <div>
                <label htmlFor="equipment_id" className={labelClass}>Оборудование{!isDisabled && requiredSpan}</label>
                <StyledSelect name="equipment_id" value={formData.equipment_id || ''} onChange={onChange} required={!isDisabled} disabled={isDisabled}>
                    <option value="" disabled>Выберите...</option>
                    {equipmentList.map(e => <option key={e.id} value={e.id}>{e.equipment_name} ({e.equipment_inv_number})</option>)}
                </StyledSelect>
            </div>
            <div>
                <label htmlFor="specialist_id" className={labelClass}>Исполнитель{!isDisabled && requiredSpan}</label>
                <StyledSelect name="specialist_id" value={formData.specialist_id || ''} onChange={onChange} required={!isDisabled} disabled={isDisabled}>
                    <option value="" disabled>Выберите...</option>
                    {specialists.map(s => <option key={s.id} value={s.id}>{s.specialist_name}</option>)}
                </StyledSelect>
            </div>
            <div className="md:col-span-2">
                <label htmlFor="description" className={labelClass}>Описание работ</label>
                <textarea 
                    name="description" 
                    value={formData.description || ''} 
                    onChange={onChange} 
                    rows={3} 
                    className="w-full mt-1 px-3 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-custom focus:border-teal-custom sm:text-sm bg-white dark:bg-dark-hover-bg dark:border-dark-border dark:text-dark-text-main disabled:bg-gray-100 dark:disabled:bg-slate-700 disabled:cursor-not-allowed" 
                    disabled={isDisabled}
                />
            </div>
            <div>
                <label className={labelClass}>Плановая дата{!isDisabled && requiredSpan}</label>
                <DatePickerInput selectedDate={(formData as any).scheduled_date} onChange={(d: Date | null) => onDateChange('scheduled_date', d)} disabled={isDisabled} />
            </div>
            {mode !== 'new' && (
                <div>
                    <label htmlFor="status" className={labelClass}>Статус</label>
                    <StyledSelect name="status" value={formData.status || ''} onChange={onChange} disabled={isDisabled}>
                        {getStatusOptions()}
                    </StyledSelect>
                </div>
            )}
            
            {/* Recurrence Section */}
            <div className="md:col-span-2 mt-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-text-main dark:text-dark-text-main mb-2">Повторение задачи</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                        <label className={labelClass}>Периодичность</label>
                        <StyledSelect name="recurrence_type" value={formData.recurrence_type || RecurrenceType.None} onChange={onChange} disabled={isDisabled}>
                            {Object.values(RecurrenceType).map(t => <option key={t} value={t}>{t}</option>)}
                        </StyledSelect>
                    </div>
                    {hasRecurrence && (
                        <div>
                            <label className={labelClass}>Интервал (например, каждые X д/н/м)</label>
                            <StyledInput type="number" min="1" name="recurrence_interval" value={formData.recurrence_interval || 1} onChange={onChange} disabled={isDisabled} />
                        </div>
                    )}
                    {hasRecurrence && (
                        <div>
                            <label className={labelClass}>Дата окончания (необяз.)</label>
                            <DatePickerInput selectedDate={(formData as any).recurrence_end_date} onChange={(d: Date | null) => onDateChange('recurrence_end_date', d)} placeholderText="Бессрочно" isClearable disabled={isDisabled} />
                        </div>
                    )}
                </div>
                {mode === 'edit' && hasRecurrence && (
                    <p className="text-xs text-blue-600 mt-2">
                        * Чтобы остановить повторение, выберите "Нет" в поле Периодичность или установите Дату окончания.
                    </p>
                )}
            </div>

            {mode !== 'new' && formData.status === MaintenanceStatus.Completed && (
                    <div className="md:col-span-2 pt-2">
                    <label className={labelClass}>Дата выполнения</label>
                    <DatePickerInput selectedDate={(formData as any).completion_date} onChange={(d: Date | null) => onDateChange('completion_date', d)} disabled={isDisabled} />
                </div>
            )}
        </>
    );
};

export default MaintenanceForm;
