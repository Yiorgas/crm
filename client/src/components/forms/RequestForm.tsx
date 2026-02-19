
import * as React from 'react';
import { FormRequestItem, DirectoryItem, InitiatorItem, SpecialistItem, RequestStatus } from '../../types';
import StyledInput from './StyledInput';
import StyledSelect from './StyledSelect';
import DatePickerInput from '../DatePickerInput';

interface RequestFormProps {
    formData: FormRequestItem | Partial<FormRequestItem>;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onDateChange: (name: string, date: Date | null) => void;
    directories: {
        categories: DirectoryItem[];
        statuses: DirectoryItem[];
        priorities: DirectoryItem[];
        specialists: SpecialistItem[];
        initiators: InitiatorItem[];
    };
    mode: 'view' | 'edit' | 'new';
}

const RequestForm: React.FC<RequestFormProps> = ({ formData, onChange, onDateChange, directories, mode }) => {
    const labelClass = "block text-xs font-medium text-text-main dark:text-dark-text-main";
    const requiredSpan = <span className="text-red-500 ml-1">*</span>;
    const currentStatusId = formData.status_id;
    const currentStatusName = directories.statuses.find(s => s.id === currentStatusId)?.name;
    const isDisabled = mode === 'view';

    return (
        <>
            <div className="md:col-span-2">
                <label htmlFor="request_theme" className={labelClass}>Тема{!isDisabled && requiredSpan}</label>
                <StyledInput 
                    type="text" 
                    name="request_theme" 
                    value={formData.request_theme || ''} 
                    onChange={onChange} 
                    required={!isDisabled} 
                    disabled={isDisabled}
                    autoFocus={mode !== 'view'} // Focus on load for edit/new
                />
            </div>
            <div>
                <label htmlFor="initiator_id" className={labelClass}>Инициатор{!isDisabled && requiredSpan}</label>
                <StyledSelect name="initiator_id" value={formData.initiator_id || ''} onChange={onChange} required={!isDisabled} disabled={isDisabled}>
                    <option value="" disabled>Выберите...</option>
                    {directories.initiators.map(i => <option key={i.id} value={i.id}>{i.initiator_name}</option>)}
                </StyledSelect>
            </div>
            <div>
                <label htmlFor="specialist_id" className={labelClass}>Специалист{!isDisabled && requiredSpan}</label>
                <StyledSelect name="specialist_id" value={formData.specialist_id || ''} onChange={onChange} required={!isDisabled} disabled={isDisabled}>
                    <option value="" disabled>Выберите...</option>
                    {directories.specialists.map(s => <option key={s.id} value={s.id}>{s.specialist_name}</option>)}
                </StyledSelect>
            </div>
            <div>
                <label htmlFor="category_id" className={labelClass}>Категория{!isDisabled && requiredSpan}</label>
                <StyledSelect 
                    name="category_id" 
                    value={formData.category_id || ''} 
                    onChange={onChange} 
                    required={!isDisabled}
                    disabled={isDisabled}
                >
                    <option value="" disabled>Выберите...</option>
                    {directories.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </StyledSelect>
            </div>
            <div>
                <label htmlFor="priority_id" className={labelClass}>Приоритет{!isDisabled && requiredSpan}</label>
                <StyledSelect name="priority_id" value={formData.priority_id || ''} onChange={onChange} required={!isDisabled} disabled={isDisabled}>
                    <option value="" disabled>Выберите...</option>
                    {directories.priorities.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </StyledSelect>
            </div>
            <div className="md:col-span-2">
                <label htmlFor="request_description" className={labelClass}>Описание</label>
                <textarea 
                    name="request_description" 
                    value={formData.request_description || ''} 
                    onChange={onChange} 
                    rows={4} 
                    className="w-full mt-1 px-3 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-custom focus:border-teal-custom sm:text-sm bg-white dark:bg-dark-hover-bg dark:border-dark-border dark:text-dark-text-main disabled:bg-gray-100 dark:disabled:bg-slate-700 disabled:cursor-not-allowed" 
                    disabled={isDisabled}
                />
            </div>
            
            <div>
                <label htmlFor="status_id" className={labelClass}>Статус{!isDisabled && requiredSpan}</label>
                <StyledSelect name="status_id" value={formData.status_id || ''} onChange={onChange} required={!isDisabled} disabled={isDisabled}>
                    <option value="" disabled>Выберите...</option>
                    {directories.statuses
                        .filter(s => s.name !== RequestStatus.Archived || s.id === formData.status_id)
                        .map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                    }
                </StyledSelect>
            </div>
            <div>
                <label className={labelClass}>Дата создания</label>
                <DatePickerInput 
                    selectedDate={formData.request_created_at} 
                    onChange={(d: Date | null) => onDateChange('request_created_at', d)} 
                    disabled={mode !== 'new'}
                    showTimeSelect
                    dateFormat="dd.MM.yyyy HH:mm"
                />
            </div>
            {currentStatusName === RequestStatus.Closed && (
                <div className="md:col-span-2">
                    <label className={labelClass}>Дата закрытия</label>
                    <DatePickerInput 
                        selectedDate={formData.request_closed_at} 
                        onChange={(d: Date | null) => onDateChange('request_closed_at', d)} 
                        showTimeSelect
                        dateFormat="dd.MM.yyyy HH:mm"
                        disabled={isDisabled}
                    />
                </div>
            )}
        </>
    );
};

export default RequestForm;
