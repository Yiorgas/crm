
import * as React from 'react';
import DynamicIcon from '@/components/icons';
import ToggleSwitch from '@/components/ToggleSwitch';
import { useAuth } from '@/contexts/AuthContext';
import { navItems, accountLinks } from '@/config/navigation';
import * as api from '@/services/api';
import { useToast } from '@/contexts/ToastContext';

const SystemSettings: React.FC = () => {
    const { addToast } = useToast();
    const [ldapUrl, setLdapUrl] = React.useState('');
    const [baseDn, setBaseDn] = React.useState('');
    const [bindDn, setBindDn] = React.useState('');
    const [ldapPassword, setLdapPassword] = React.useState('');
    const [syncSchedule, setSyncSchedule] = React.useState('manual');
    const [ldapTimeout, setLdapTimeout] = React.useState('10000');
    const [useSsl, setUseSsl] = React.useState(false);
    const [enableAdIntegration, setEnableAdIntegration] = React.useState(false);
    const [ouPaths, setOuPaths] = React.useState<Array<{ path: string; label: string }>>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    const { guestVisibilityConfig, setGuestVisibilityConfig, companyName, companyLogo } = useAuth();
    const allNavItems = React.useMemo(() => [...navItems, ...accountLinks], []);

    React.useEffect(() => {
        const loadSettings = async () => {
            setIsLoading(true);
            try {
                const settings = await api.getSystemSettings();
                const ldap = settings.ldap;
                setLdapUrl(ldap.ldapUrl);
                setBaseDn(ldap.baseDn);
                setBindDn(ldap.bindDn);
                setLdapPassword(ldap.ldapPassword || '');
                setSyncSchedule(ldap.syncSchedule);
                setLdapTimeout(ldap.ldapTimeout);
                setUseSsl(ldap.useSsl);
                setEnableAdIntegration(ldap.enableAdIntegration);
                setOuPaths(ldap.ouPaths || []);
            } catch (error) {
                addToast("Не удалось загрузить настройки", "error");
            } finally {
                setIsLoading(false);
            }
        };
        loadSettings();
    }, [addToast]);

    const handleGuestVisibilityChange = (path: string, isVisible: boolean) => {
        setGuestVisibilityConfig((prev: any) => ({ ...prev, [path]: isVisible }));
    };

    const handleSave = async () => {
        try {
            await api.updateSystemSettings({
                ldap: {
                    ldapUrl,
                    baseDn,
                    bindDn,
                    ldapPassword,
                    syncSchedule,
                    ldapTimeout,
                    useSsl,
                    enableAdIntegration,
                    ouPaths
                },
                guestVisibility: guestVisibilityConfig,
                branding: {
                    companyName,
                    companyLogo
                }
            });
            addToast("Настройки успешно сохранены", "success");
        } catch (error) {
            addToast("Ошибка при сохранении настроек", "error");
        }
    };

    const inputClass = "w-full mt-1 px-3 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-custom focus:border-teal-custom sm:text-sm bg-white dark:bg-dark-hover-bg dark:border-dark-border dark:text-dark-text-main text-text-main";
    const labelClass = "block text-sm font-medium text-text-secondary dark:text-dark-text-secondary";

    if (isLoading) return <div className="p-8 text-center"><DynamicIcon name="CogIcon" className="w-8 h-8 animate-spin mx-auto text-gray-400" /></div>;

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main border-b dark:border-dark-border pb-3 mb-4">Интеграция с Active Directory/LDAP</h3>
                <div className="flex items-start space-x-4 mb-6">
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1 flex-grow">
                        Включите интеграцию для автоматической синхронизации пользователей и аутентификации через доменные учетные записи.
                    </p>
                    <ToggleSwitch id="ad-integration" checked={enableAdIntegration} onChange={setEnableAdIntegration} />
                </div>

                <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 transition-opacity ${enableAdIntegration ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                    <div><label htmlFor="ldapUrl" className={labelClass}>LDAP URL</label><input id="ldapUrl" type="text" value={ldapUrl} onChange={e => setLdapUrl(e.target.value)} className={inputClass} /></div>
                    <div><label htmlFor="baseDn" className={labelClass}>Base DN</label><input id="baseDn" type="text" value={baseDn} onChange={e => setBaseDn(e.target.value)} className={inputClass} /></div>
                    <div><label htmlFor="bindDn" className={labelClass}>Bind DN</label><input id="bindDn" type="text" value={bindDn} onChange={e => setBindDn(e.target.value)} className={inputClass} /></div>
                    <div><label htmlFor="ldapPassword" className={labelClass}>Пароль</label><input id="ldapPassword" type="password" value={ldapPassword} onChange={e => setLdapPassword(e.target.value)} className={inputClass} /></div>
                    <div><label htmlFor="ldapTimeout" className={labelClass}>Тайм-аут (ms)</label><input id="ldapTimeout" type="text" value={ldapTimeout} onChange={e => setLdapTimeout(e.target.value)} className={inputClass} /></div>
                    <div className="flex items-center space-x-2 pt-6"><ToggleSwitch id="use-ssl" checked={useSsl} onChange={setUseSsl} /><label htmlFor="use-ssl" className={labelClass}>Использовать SSL</label></div>
                </div>

                {enableAdIntegration && (
                    <div className="mt-8">
                        <h4 className="text-sm font-semibold text-text-main dark:text-dark-text-main mb-4 flex items-center">
                            <DynamicIcon name="FolderOpenIcon" className="w-4 h-4 mr-2" />
                            Пути к контейнерам (OU Paths)
                        </h4>
                        <div className="space-y-3">
                            {ouPaths.map((ou, index) => (
                                <div key={index} className="flex gap-3 items-end">
                                    <div className="flex-grow">
                                        <label className="block text-xs text-text-secondary dark:text-dark-text-secondary mb-1">LDAP Path (DN)</label>
                                        <input
                                            type="text"
                                            placeholder="OU=Users,DC=example,DC=com"
                                            value={ou.path}
                                            onChange={e => {
                                                const newPaths = [...ouPaths];
                                                newPaths[index].path = e.target.value;
                                                setOuPaths(newPaths);
                                            }}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="w-1/3">
                                        <label className="block text-xs text-text-secondary dark:text-dark-text-secondary mb-1">Метка (Офис/Завод и т.д.)</label>
                                        <input
                                            type="text"
                                            placeholder="Офис"
                                            value={ou.label}
                                            onChange={e => {
                                                const newPaths = [...ouPaths];
                                                newPaths[index].label = e.target.value;
                                                setOuPaths(newPaths);
                                            }}
                                            className={inputClass}
                                        />
                                    </div>
                                    <button
                                        onClick={() => setOuPaths(ouPaths.filter((_, i) => i !== index))}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors border border-transparent hover:border-red-200"
                                    >
                                        <DynamicIcon name="TrashIcon" className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                            {ouPaths.length === 0 && (
                                <p className="text-xs text-gray-400 italic">Пути не настроены. Пользователи не будут импортированы.</p>
                            )}
                            <button
                                onClick={() => setOuPaths([...ouPaths, { path: '', label: '' }])}
                                className="mt-2 text-sm text-teal-custom hover:text-teal-hover flex items-center font-medium"
                            >
                                <DynamicIcon name="PlusIcon" className="w-4 h-4 mr-1" />
                                Добавить путь
                            </button>
                        </div>
                    </div>
                )}

                <div className={`mt-6 pt-4 border-t dark:border-dark-border transition-opacity ${enableAdIntegration ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                    <label htmlFor="syncSchedule" className={labelClass}>Частота синхронизации</label>
                    <select id="syncSchedule" value={syncSchedule} onChange={e => setSyncSchedule(e.target.value)} className={inputClass}>
                        <option value="manual">Вручную</option>
                        <option value="hourly">Каждый час</option>
                        <option value="daily">Ежедневно (в 03:00)</option>
                    </select>
                </div>
            </div>

            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main border-b dark:border-dark-border pb-3 mb-4">Видимость для роли "Гость"</h3>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-4">Выберите, какие разделы бокового меню будут доступны пользователям с ролью "Гость".</p>
                <div className="space-y-3">
                    {allNavItems.map(item => (
                        <div key={item.path} className="flex items-center justify-between">
                            <label htmlFor={`guest-vis-${item.path}`} className="text-sm text-text-main dark:text-dark-text-main">{item.name}</label>
                            <ToggleSwitch id={`guest-vis-${item.path}`} checked={guestVisibilityConfig[item.path] === true} onChange={(checked) => handleGuestVisibilityChange(item.path, checked)} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex justify-end mt-4">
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

export default SystemSettings;
