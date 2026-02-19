
import * as React from 'react';
import { InstructionItem, DirectoryItem } from '../../types';
import StyledInput from './StyledInput';
import StyledSelect from './StyledSelect';

interface InstructionFormProps {
    formData: InstructionItem | Partial<InstructionItem>;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; // New prop
    directories: {
        categories: DirectoryItem[];
    };
    mode?: 'view' | 'edit' | 'new';
}

const labelClass = "block text-sm font-medium text-gray-700 mb-1";

const InstructionForm: React.FC<InstructionFormProps> = ({ formData, onChange, onFileChange, directories, mode }) => {
    const isDisabled = mode === 'view';
    const requiredSpan = <span className="text-red-500 ml-1">*</span>;
    // ...
    return (
        <>
            {/* ... title, category, version ... */}
            <div>
                <label htmlFor="instruction_content" className={labelClass}>Содержание{!isDisabled && requiredSpan}</label>
                {/* ... textarea ... */}
            </div>
            {!isDisabled && (
                <div className="mt-4">
                    <label className={labelClass}>Добавить скриншоты</label>
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={onFileChange}
                        className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                    />
                </div>
            )}
        </>
    );
};

export default InstructionForm;
