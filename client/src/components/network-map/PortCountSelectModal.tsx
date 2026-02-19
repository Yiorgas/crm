
import * as React from 'react';
import Portal from '../Portal';
import DynamicIcon from '../icons';
import StyledInput from '../forms/StyledInput';

interface PortCountSelectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (count: number) => void;
    itemName: string;
}

const QUICK_OPTIONS = [1, 2, 4, 8, 16, 24, 48];

const PortCountSelectModal: React.FC<PortCountSelectModalProps> = ({ isOpen, onClose, onConfirm, itemName }) => {
    const [portCount, setPortCount] = React.useState<string>('24');
    const [error, setError] = React.useState('');
    const inputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (isOpen) {
            setPortCount('24');
            setError('');
            // Focus input on open
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    const handleConfirm = (e?: React.FormEvent) => {
        e?.preventDefault();
        const count = parseInt(portCount, 10);
        
        if (isNaN(count) || count < 1 || count > 100) {
            setError('Количество портов должно быть от 1 до 100');
            return;
        }
        
        onConfirm(count);
    };

    if (!isOpen) return null;

    return (
        <Portal>
            <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center z-modal p-4 animate-fade-in backdrop-blur-sm">
                <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl p-6 w-full max-w-sm animate-scale-in border border-gray-100 dark:border-slate-700">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-text-main dark:text-dark-text-main">Конфигурация портов</h3>
                            <p className="text-sm text-teal-custom font-medium mt-1">{itemName}</p>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                            <DynamicIcon name="XMarkIcon" className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <form onSubmit={handleConfirm} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                Количество портов (1-100)
                            </label>
                            <StyledInput 
                                ref={inputRef}
                                type="number" 
                                min="1" 
                                max="100" 
                                value={portCount} 
                                onChange={(e) => {
                                    setPortCount(e.target.value);
                                    setError('');
                                }}
                                className="text-center text-lg font-bold py-3"
                            />
                            {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                Быстрый выбор
                            </label>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {QUICK_OPTIONS.map(opt => (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => { setPortCount(opt.toString()); setError(''); }}
                                        className={`w-10 h-10 rounded-lg text-sm font-medium transition-all duration-200 border
                                            ${parseInt(portCount) === opt 
                                                ? 'bg-teal-custom text-white border-teal-custom shadow-md transform scale-105' 
                                                : 'bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:border-teal-custom hover:text-teal-custom'
                                            }`}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-slate-700 mt-6">
                            <button 
                                type="button" 
                                onClick={onClose} 
                                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                Отмена
                            </button>
                            <button 
                                type="submit" 
                                className="px-6 py-2 text-sm font-bold text-white bg-teal-custom rounded-lg hover:bg-teal-hover shadow-lg shadow-teal-500/30 transition-all active:scale-95"
                            >
                                OK
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Portal>
    );
};

export default PortCountSelectModal;
