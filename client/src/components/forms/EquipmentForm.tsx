
import * as React from 'react';
import { FormEquipmentItem, DirectoryItem, Specialist, InitiatorItem, EquipmentItemStatus, SpecialistRole } from '../../types';
import StyledInput from './StyledInput';
import StyledSelect from './StyledSelect';
import DatePickerInput from '../DatePickerInput';

interface EquipmentFormProps {
    formData: FormEquipmentItem | Partial<FormEquipmentItem>;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onDateChange: (name: string, date: Date | null) => void;
    directories: {
        types: DirectoryItem[];
        statuses: DirectoryItem[];
        locations: DirectoryItem[];
    };
    specialists: Specialist[];
    initiators: InitiatorItem[];
    mode: 'view' | 'edit' | 'new';
}

const EquipmentForm: React.FC<EquipmentFormProps> = ({ 
    formData, 
    onChange, 
    onDateChange, 
    directories, 
    specialists, 
    initiators, 
    mode 
}) => {
    const labelClass = "block text-xs font-medium text-text-main dark:text-dark-text-main";
    const requiredSpan = <span className="text-red-500 ml-1">*</span>;
    const isDisabled = mode === 'view';

    const responsibleSpecialists = specialists.filter(s => s.specialist_role !== SpecialistRole.Guest);
    
    // Combine and sort responsible persons for the select dropdown
    const allResponsiblePersons = React.useMemo(() => {
        return [
            ...responsibleSpecialists.map(s => ({ id: s.id, name: s.specialist_name, group: 'Специалисты' })),
            ...initiators.map(i => ({ id: i.id, name: i.initiator_name, group: 'Инициаторы' }))
        ].sort((a, b) => a.name.localeCompare(b.name));
    }, [responsibleSpecialists, initiators]);

    return (
        <>
            <div>
                <label htmlFor="equipment_name" className={labelClass}>Наименование{!isDisabled && requiredSpan}</label>
                <StyledInput 
                    type="text" 
                    name="equipment_name" 
                    value={formData.equipment_name || ''} 
                    onChange={onChange} 
                    required={!isDisabled} 
                    disabled={isDisabled}
                    autoFocus={mode !== 'view'}
                />
            </div>
            <div>
                <label htmlFor="type_id" className={labelClass}>Тип{!isDisabled && requiredSpan}</label>
                <StyledSelect 
                    name="type_id" 
                    value={formData.type_id || ''} 
                    onChange={onChange} 
                    required={!isDisabled}
                    disabled={isDisabled}
                >
                    <option value="" disabled>Выберите...</option>
                    {directories.types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </StyledSelect>
            </div>
            <div>
                <label htmlFor="equipment_inv_number" className={labelClass}>Инвентарный номер</label>
                <StyledInput 
                    type="text" 
                    name="equipment_inv_number" 
                    value={formData.equipment_inv_number || ''} 
                    onChange={onChange} 
                    disabled={isDisabled}
                />
            </div>
            <div>
                <label htmlFor="equipment_serial_number" className={labelClass}>Серийный номер{!isDisabled && requiredSpan}</label>
                <StyledInput 
                    type="text" 
                    name="equipment_serial_number" 
                    value={formData.equipment_serial_number || ''} 
                    onChange={onChange} 
                    required={!isDisabled} 
                    disabled={isDisabled}
                />
            </div>
            <div>
                <label htmlFor="status_id" className={labelClass}>Статус{!isDisabled && requiredSpan}</label>
                <StyledSelect 
                    name="status_id" 
                    value={formData.status_id || ''} 
                    onChange={onChange} 
                    required={!isDisabled}
                    disabled={isDisabled}
                >
                    <option value="" disabled>Выберите...</option>
                    {directories.statuses
                        .filter(s => s.name !== EquipmentItemStatus.Archived)
                        .map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                    }
                </StyledSelect>
            </div>
            <div>
                <label htmlFor="location_id" className={labelClass}>Местоположение{!isDisabled && requiredSpan}</label>
                <StyledSelect 
                    name="location_id" 
                    value={formData.location_id || ''} 
                    onChange={onChange} 
                    required={!isDisabled}
                    disabled={isDisabled}
                >
                    <option value="" disabled>Выберите...</option>
                    {directories.locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </StyledSelect>
            </div>
            <div className="md:col-span-2">
                <label htmlFor="responsible_id" className={labelClass}>Ответственное лицо</label>
                <StyledSelect 
                    name="responsible_id" 
                    value={formData.responsible_id || ''} 
                    onChange={onChange}
                    disabled={isDisabled}
                >
                    <option value="">Не назначено</option>
                    <optgroup label="Специалисты">
                        {allResponsiblePersons
                            .filter(p => p.group === 'Специалисты')
                            .map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </optgroup>
                    <optgroup label="Инициаторы">
                        {allResponsiblePersons
                            .filter(p => p.group === 'Инициаторы')
                            .map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </optgroup>
                </StyledSelect>
            </div>
            <div className="md:col-span-2">
                <label className={labelClass}>Дата добавления</label>
                <DatePickerInput 
                    selectedDate={formData.equipment_added_at} 
                    onChange={(d: Date | null) => onDateChange('equipment_added_at', d)} 
                    disabled={isDisabled}
                />
            </div>
        </>
    );
};

export default EquipmentForm;
