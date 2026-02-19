
import * as React from 'react';
import { InitiatorItem } from '../../types';
import StyledInput from './StyledInput';

interface InitiatorFormProps {
    formData: InitiatorItem | Partial<InitiatorItem>;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    mode?: 'view' | 'edit' | 'new';
}

const InitiatorForm: React.FC<InitiatorFormProps> = ({ formData, onChange, mode }) => {
    const labelClass = "block text-xs font-medium text-text-main dark:text-dark-text-main";
    const requiredSpan = <span className="text-red-500 ml-1">*</span>;
    const isDisabled = mode === 'view';

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <label htmlFor="initiator_name" className={labelClass}>ФИО{!isDisabled && requiredSpan}</label>
                    <StyledInput
                        type="text"
                        name="initiator_name"
                        value={formData.initiator_name || ''}
                        onChange={onChange}
                        required={!isDisabled}
                        disabled={isDisabled}
                        autoFocus={mode !== 'view'}
                    />
                </div>
                <div>
                    <label htmlFor="initiator_email" className={labelClass}>Email{!isDisabled && requiredSpan}</label>
                    <StyledInput
                        type="email"
                        name="initiator_email"
                        value={formData.initiator_email || ''}
                        onChange={onChange}
                        required={!isDisabled}
                        disabled={isDisabled}
                    />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <label htmlFor="initiator_phone" className={labelClass}>Телефон</label>
                    <StyledInput
                        type="text"
                        name="initiator_phone"
                        value={formData.initiator_phone || ''}
                        onChange={onChange}
                        disabled={isDisabled}
                    />
                </div>
                <div>
                    <label htmlFor="initiator_city" className={labelClass}>Город</label>
                    <StyledInput
                        type="text"
                        name="initiator_city"
                        value={formData.initiator_city || ''}
                        onChange={onChange}
                        disabled={isDisabled}
                    />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <label htmlFor="initiator_department" className={labelClass}>Отдел</label>
                    <StyledInput
                        type="text"
                        name="initiator_department"
                        value={formData.initiator_department || ''}
                        onChange={onChange}
                        disabled={isDisabled}
                    />
                </div>
                <div>
                    <label htmlFor="initiator_position" className={labelClass}>Должность</label>
                    <StyledInput
                        type="text"
                        name="initiator_position"
                        value={formData.initiator_position || ''}
                        onChange={onChange}
                        disabled={isDisabled}
                    />
                </div>
                <div>
                    <label htmlFor="initiator_location" className={labelClass}>Местоположение (AD)</label>
                    <StyledInput
                        type="text"
                        name="initiator_location"
                        value={formData.initiator_location || ''}
                        onChange={onChange}
                        disabled={true} // Read-only from AD
                    />
                </div>
            </div>
        </>
    );
};

export default InitiatorForm;
