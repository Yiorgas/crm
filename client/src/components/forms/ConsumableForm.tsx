
import * as React from 'react';
import { ConsumableItem, DirectoryItem } from '../../types';
import StyledInput from './StyledInput';
import StyledSelect from './StyledSelect';

interface ConsumableFormProps {
    formData: ConsumableItem | Partial<ConsumableItem>;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    directories: {
        types: DirectoryItem[];
        locations: DirectoryItem[];
    };
    mode?: 'view' | 'edit' | 'new';
}

const ConsumableForm: React.FC<ConsumableFormProps> = ({ formData, onChange, directories, mode }) => {
    const labelClass = "block text-xs font-medium text-text-main dark:text-dark-text-main";
    const requiredSpan = <span className="text-red-500 ml-1">*</span>;
    const mockUnits = ['шт.', 'пачка', 'упаковка', 'комплект', 'рулон'];
    const isDisabled = mode === 'view';

    return (
        <>
            <div className="md:col-span-2">
                <label htmlFor="consumable_name" className={labelClass}>Наименование{!isDisabled && requiredSpan}</label>
                <StyledInput
                    type="text"
                    name="consumable_name"
                    value={formData.consumable_name || ''}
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
            <div>
                <label htmlFor="consumable_quantity" className={labelClass}>Количество</label>
                <StyledInput
                    type="number"
                    min="0"
                    name="consumable_quantity"
                    value={formData.consumable_quantity ?? ''}
                    onChange={onChange}
                    disabled={isDisabled}
                />
            </div>
            <div>
                <label htmlFor="consumable_unit" className={labelClass}>Ед. изм.{!isDisabled && requiredSpan}</label>
                <div className="relative">
                    <StyledInput
                        type="text"
                        name="consumable_unit"
                        value={formData.consumable_unit || ''}
                        onChange={onChange}
                        required={!isDisabled}
                        disabled={isDisabled}
                        list="unit-suggestions"
                        placeholder="Выберите или введите..."
                    />
                    <datalist id="unit-suggestions">
                        {mockUnits.map(u => <option key={u} value={u} />)}
                    </datalist>
                </div>
            </div>
            <div className="md:col-span-2">
                <label htmlFor="consumable_min_stock" className={labelClass}>Мин. остаток</label>
                <StyledInput
                    type="number"
                    min="0"
                    name="consumable_min_stock"
                    value={formData.consumable_min_stock ?? ''}
                    onChange={onChange}
                    disabled={isDisabled}
                />
            </div>
        </>
    );
};

export default ConsumableForm;
