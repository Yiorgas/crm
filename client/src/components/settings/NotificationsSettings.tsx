
import * as React from 'react';
import ToggleSwitch from '../ToggleSwitch';
import * as api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import DynamicIcon from '../icons';

const NotificationRow: React.FC<{ id: string; label: string; emailChecked: boolean; onEmailChange: (c:boolean) => void; systemChecked: boolean; onSystemChange: (c:boolean) => void; }> = 
({ id, label, emailChecked, onEmailChange, systemChecked, onSystemChange }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-dark-border last:border-b-0">
        <span className="text-sm text-text-main dark:text-dark-text-main">{label}</span>
        <div className="flex items-center space-x-8">
            <ToggleSwitch id={`${id}-email`} checked={emailChecked} onChange={onEmailChange} />
            <ToggleSwitch id={`${id}-system`} checked={systemChecked} onChange={onSystemChange} />
        </div>
    </div>
);


const NotificationsSettings: React.FC = () => {
    const { addToast } = useToast();
    const [isLoading, setIsLoading] = React.useState(true);

    // SMTP State
    const [enableSmtp, setEnableSmtp] = React.useState(false); 
    const [smtpServer, setSmtpServer] = React.useState('');
    const [smtpPort, setSmtpPort] = React.useState('');
    const [smtpUser, setSmtpUser] = React.useState('');
    const [smtpPassword, setSmtpPassword] = React.useState('');
    const [smtpFrom, setSmtpFrom] = React.useState('');
    const [smtpEncryption, setSmtpEncryption] = React.useState('TLS');

    // Notification Events State
    const [notifEvents, setNotifEvents] = React.useState({
        email: { newRequest: false, statusChange: false, responsibleAssigned: false, commentAdded: false, requestClosed: false },
        system: { newRequest: false, statusChange: false, responsibleAssigned: false, commentAdded: false, requestClosed: false }
    });

    React.useEffect(() => {
        const loadSettings = async () => {
            setIsLoading(true);
            try {
                const settings = await api.getSystemSettings();
                const smtp = settings.smtp;
                setEnableSmtp(smtp.enableSmtp);
                setSmtpServer(smtp.smtpServer);
                setSmtpPort(smtp.smtpPort);
                setSmtpUser(smtp.smtpUser);
                setSmtpPassword(smtp.smtpPassword || '');
                setSmtpFrom(smtp.smtpFrom);
                setSmtpEncryption(smtp.smtpEncryption);
                setNotifEvents(settings.notifications);
            } catch (error) {
                addToast("Не удалось загрузить настройки", "error");
            } finally {
                setIsLoading(false);
            }
        };
        loadSettings();
    }, [addToast]);

    const handleSave = async () => {
        try {
            await api.updateSystemSettings({
                smtp: {
                    enableSmtp,
                    smtpServer,
                    smtpPort,
                    smtpUser,
                    smtpPassword,
                    smtpFrom,
                    smtpEncryption
                },
                notifications: notifEvents
            });
            addToast("Настройки успешно сохранены", "success");
        } catch (error) {
            addToast("Ошибка при сохранении настроек", "error");
        }
    };

    const updateNotif = (channel: 'email' | 'system', type: keyof typeof notifEvents['email'], value: boolean) => {
        setNotifEvents(prev => ({
            ...prev,
            [channel]: { ...prev[channel], [type]: value }
        }));
    };
    
    const inputClass = "w-full mt-1 px-3 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-custom focus:border-teal-custom sm:text-sm bg-white dark:bg-dark-hover-bg dark:border-dark-border dark:text-dark-text-main text-text-main";
    const labelClass = "block text-sm font-medium text-text-secondary dark:text-dark-text-secondary";

    if (isLoading) return <div className="p-8 text-center"><DynamicIcon name="CogIcon" className="w-8 h-8 animate-spin mx-auto text-gray-400" /></div>;

    return (
    <div className="space-y-8 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main border-b dark:border-dark-border pb-3 mb-4">Настройки SMTP-сервера</h3>
             <div className="flex items-start space-x-4 mb-6">
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1 flex-grow">Настройте параметры почтового сервера для отправки email-уведомлений.</p>
                <ToggleSwitch id="smtp-enable" checked={enableSmtp} onChange={setEnableSmtp} />
            </div>
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 transition-opacity ${enableSmtp ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                <div><label htmlFor="smtpServer" className={labelClass}>Сервер</label><input id="smtpServer" value={smtpServer} onChange={e => setSmtpServer(e.target.value)} className={inputClass} /></div>
                <div><label htmlFor="smtpPort" className={labelClass}>Порт</label><input id="smtpPort" value={smtpPort} onChange={e => setSmtpPort(e.target.value)} className={inputClass} /></div>
                <div><label htmlFor="smtpUser" className={labelClass}>Пользователь</label><input id="smtpUser" value={smtpUser} onChange={e => setSmtpUser(e.target.value)} className={inputClass} /></div>
                <div><label htmlFor="smtpPassword" className={labelClass}>Пароль</label><input id="smtpPassword" type="password" value={smtpPassword} onChange={e => setSmtpPassword(e.target.value)} className={inputClass} /></div>
                <div className="md:col-span-2"><label htmlFor="smtpFrom" className={labelClass}>Отправитель (Имя {'<email@домен>'} )</label><input id="smtpFrom" value={smtpFrom} onChange={e => setSmtpFrom(e.target.value)} className={inputClass} /></div>
                <div className="md:col-span-2"><label htmlFor="smtpEncryption" className={labelClass}>Шифрование</label><select id="smtpEncryption" value={smtpEncryption} onChange={e => setSmtpEncryption(e.target.value)} className={inputClass}><option>Нет</option><option>SSL</option><option>TLS</option></select></div>
            </div>
        </div>

        <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main border-b dark:border-dark-border pb-3 mb-4">Типы уведомлений</h3>
             <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-text-secondary dark:text-dark-text-secondary">Событие</span>
                <div className="flex items-center space-x-8">
                    <span className="text-sm font-semibold text-text-secondary dark:text-dark-text-secondary">Email</span>
                    <span className="text-sm font-semibold text-text-secondary dark:text-dark-text-secondary">В системе</span>
                </div>
            </div>
            <NotificationRow 
                id="new-req" label="Новая заявка" 
                emailChecked={notifEvents.email.newRequest} onEmailChange={(c) => updateNotif('email', 'newRequest', c)} 
                systemChecked={notifEvents.system.newRequest} onSystemChange={(c) => updateNotif('system', 'newRequest', c)} 
            />
            <NotificationRow 
                id="status-change" label="Изменение статуса" 
                emailChecked={notifEvents.email.statusChange} onEmailChange={(c) => updateNotif('email', 'statusChange', c)} 
                systemChecked={notifEvents.system.statusChange} onSystemChange={(c) => updateNotif('system', 'statusChange', c)} 
            />
            <NotificationRow 
                id="resp-assign" label="Назначен ответственный" 
                emailChecked={notifEvents.email.responsibleAssigned} onEmailChange={(c) => updateNotif('email', 'responsibleAssigned', c)} 
                systemChecked={notifEvents.system.responsibleAssigned} onSystemChange={(c) => updateNotif('system', 'responsibleAssigned', c)} 
            />
            <NotificationRow 
                id="comment-add" label="Добавлен комментарий" 
                emailChecked={notifEvents.email.commentAdded} onEmailChange={(c) => updateNotif('email', 'commentAdded', c)} 
                systemChecked={notifEvents.system.commentAdded} onSystemChange={(c) => updateNotif('system', 'commentAdded', c)} 
            />
            <NotificationRow 
                id="req-close" label="Заявка закрыта" 
                emailChecked={notifEvents.email.requestClosed} onEmailChange={(c) => updateNotif('email', 'requestClosed', c)} 
                systemChecked={notifEvents.system.requestClosed} onSystemChange={(c) => updateNotif('system', 'requestClosed', c)} 
            />
        </div>

        <div className="flex justify-end">
            <button onClick={handleSave} className="bg-teal-custom hover:bg-teal-hover text-white font-bold py-2 px-6 rounded-lg shadow-md transition-colors">Сохранить изменения</button>
        </div>
    </div>
    );
};

export default NotificationsSettings;
