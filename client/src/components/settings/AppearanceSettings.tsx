
import * as React from 'react';
import { HexColorPicker } from 'react-colorful';
import ToggleSwitch from '../ToggleSwitch';
import { useAuth } from '../../contexts/AuthContext';
import StyledInput from '../forms/StyledInput';
import { useToast } from '../../contexts/ToastContext';
import * as api from '../../services/api';

const swatchColors = [
    '#EF4444', '#F97316', '#EAB308', '#22C55E', '#14B8A6', '#0EA5E9',
    '#3B82F6', '#6366F1', '#A855F7', '#EC4899'
];


const AppearanceSettings: React.FC = () => {
    const {
        theme, setTheme,
        accentColor, setAccentColor,
        compactMode, setCompactMode,
        companyName, companyLogo, setBranding
    } = useAuth();

    const { addToast } = useToast();

    // Branding State
    const [localCompanyName, setLocalCompanyName] = React.useState(companyName);
    const [localLogo, setLocalLogo] = React.useState<string | null>(companyLogo);

    const logoInputRef = React.useRef<HTMLInputElement>(null);

    const labelClass = "block text-sm font-medium text-text-secondary dark:text-dark-text-secondary";

    const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLocalLogo(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveLogo = () => {
        setLocalLogo(null);
        if (logoInputRef.current) logoInputRef.current.value = '';
    }

    const handleSave = async () => {
        try {
            await api.updateSystemSettings({
                branding: {
                    companyName: localCompanyName,
                    companyLogo: localLogo
                }
            });
            setBranding(localCompanyName, localLogo);
            addToast('Настройки внешнего вида сохранены', 'success');
        } catch (error) {
            console.error("Failed to save branding settings", error);
            addToast('Ошибка при сохранении настроек', 'error');
        }
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main border-b dark:border-dark-border pb-3 mb-4">Брендинг (White Labeling)</h3>
                <div className="space-y-6">
                    <div>
                        <label htmlFor="company-name" className={labelClass}>Название компании</label>
                        <StyledInput
                            id="company-name"
                            value={localCompanyName}
                            onChange={(e) => setLocalCompanyName(e.target.value)}
                            className="mt-1"
                        />
                        <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Отображается в боковом меню и на странице входа.</p>
                    </div>
                    <div>
                        <label className={labelClass}>Логотип компании</label>
                        <div className="mt-2 flex items-center space-x-4">
                            {/* Increased container size for better preview */}
                            <div className="w-auto h-auto min-w-[200px] min-h-[80px] max-w-[350px] flex items-center justify-center bg-gray-100 dark:bg-dark-content-bg rounded border border-gray-200 dark:border-dark-border relative overflow-hidden group p-4">
                                {localLogo ? (
                                    <img src={localLogo} alt="Logo Preview" className="max-h-32 w-auto object-contain" />
                                ) : (
                                    <span className="text-xs text-gray-400">Нет логотипа</span>
                                )}
                            </div>
                            <div className="flex flex-col space-y-2">
                                <button
                                    type="button"
                                    onClick={() => logoInputRef.current?.click()}
                                    className="px-3 py-1.5 text-sm border border-gray-300 dark:border-dark-border rounded-md hover:bg-gray-50 dark:hover:bg-dark-hover-bg text-text-main dark:text-dark-text-main transition-colors"
                                >
                                    Загрузить новый
                                </button>
                                {localLogo && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveLogo}
                                        className="px-3 py-1.5 text-sm border border-red-200 dark:border-red-900/50 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors"
                                    >
                                        Удалить логотип
                                    </button>
                                )}
                            </div>
                            <input ref={logoInputRef} type="file" className="hidden" accept="image/png, image/jpeg, image/svg+xml" onChange={handleLogoChange} />
                        </div>
                        <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Рекомендуемый размер: ширина 200-300px. PNG, JPG или SVG.</p>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main border-b dark:border-dark-border pb-3 mb-4">Интерфейс</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label htmlFor="dark-mode" className={labelClass}>Темный режим</label>
                        <ToggleSwitch
                            id="dark-mode"
                            checked={theme === 'dark'}
                            onChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <label htmlFor="compact-mode" className={labelClass}>Компактный режим</label>
                            <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-0.5">Уменьшает отступы в таблицах и меню для отображения большего количества данных.</p>
                        </div>
                        <ToggleSwitch
                            id="compact-mode"
                            checked={compactMode}
                            onChange={setCompactMode}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Акцентный цвет</label>
                        <div className="mt-2 space-y-4">
                            <HexColorPicker color={accentColor} onChange={setAccentColor} />
                            <div>
                                <h4 className="text-xs font-medium text-text-secondary dark:text-dark-text-secondary mb-2">Основные цвета</h4>
                                <div className="flex flex-wrap gap-2">
                                    {swatchColors.map(color => (
                                        <button
                                            key={color}
                                            type="button"
                                            title={color}
                                            onClick={() => setAccentColor(color)}
                                            className={`w-7 h-7 rounded-full cursor-pointer transition-transform duration-150 ease-in-out focus:outline-none 
                                            ${accentColor.toLowerCase() === color.toLowerCase() ? 'ring-2 ring-offset-2 dark:ring-offset-dark-card-bg ring-teal-custom scale-110' : 'hover:scale-110'}`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={handleSave}
                    className="bg-teal-custom hover:bg-teal-hover text-white font-bold py-2 px-6 rounded-lg shadow-md transition-colors"
                >
                    Сохранить изменения
                </button>
            </div>
        </div>
    );
};

export default AppearanceSettings;
