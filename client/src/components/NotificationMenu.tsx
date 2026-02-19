
import * as React from 'react';
import { Link } from 'react-router-dom';
import DynamicIcon, { IconName } from './icons';
import Dropdown from './Dropdown';
import { NotificationItem } from '../types';
import * as api from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import ru from 'date-fns/locale/ru';
import EmptyState from './EmptyState';

const NotificationMenu: React.FC = () => {
    const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = React.useState(0);

    const fetchNotifications = async () => {
        try {
            const data = await api.getNotifications();
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.is_read).length);
        } catch (e) {
            console.error("Failed to load notifications", e);
        }
    };

    React.useEffect(() => {
        fetchNotifications();
        
        // Poll every minute as fallback
        const interval = setInterval(fetchNotifications, 60000);

        // Listen for real-time updates from the API
        const handleUpdate = () => fetchNotifications();
        window.addEventListener('notification-update', handleUpdate);

        return () => {
            clearInterval(interval);
            window.removeEventListener('notification-update', handleUpdate);
        };
    }, []);

    const handleMarkAsRead = async (id: string) => {
        await api.markNotificationAsRead(id);
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const handleMarkAllRead = async () => {
        await api.markAllNotificationsAsRead();
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        setUnreadCount(0);
    };

    const getIconForType = (type: string): IconName => {
        switch (type) {
            case 'success': return 'CheckCircleIcon';
            case 'warning': return 'ExclamationTriangleIcon';
            case 'error': return 'ExclamationTriangleIcon';
            default: return 'BellIcon';
        }
    };

    const getColorForType = (type: string): string => {
        switch (type) {
            case 'success': return 'text-green-500 bg-green-100 dark:bg-green-900/30';
            case 'warning': return 'text-orange-500 bg-orange-100 dark:bg-orange-900/30';
            case 'error': return 'text-red-500 bg-red-100 dark:bg-red-900/30';
            default: return 'text-blue-500 bg-blue-100 dark:bg-blue-900/30';
        }
    };

    return (
        <Dropdown
            align="right"
            width="w-80 sm:w-96"
            trigger={
                <button className="p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:text-teal-custom hover:bg-gray-100 dark:hover:bg-dark-hover-bg transition-colors relative" aria-label="Уведомления">
                    <DynamicIcon name="BellIcon" className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-dark-card-bg"></span>
                    )}
                </button>
            }
        >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-600">
                <h3 className="font-semibold text-text-main dark:text-dark-text-main">Уведомления</h3>
                {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="text-xs text-teal-custom hover:underline">
                        Прочитать все
                    </button>
                )}
            </div>
            <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                    <EmptyState 
                        title="Нет уведомлений" 
                        icon="BellIcon" 
                        className="py-6"
                    />
                ) : (
                    notifications.map(item => (
                        <div 
                            key={item.id} 
                            className={`px-4 py-3 border-b border-gray-50 dark:border-slate-700 last:border-0 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${!item.is_read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                        >
                            <div className="flex items-start">
                                <div className={`p-2 rounded-full mr-3 flex-shrink-0 ${getColorForType(item.type)}`}>
                                    <DynamicIcon name={getIconForType(item.type)} className="w-4 h-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-text-main dark:text-dark-text-main truncate">
                                        {item.title}
                                    </p>
                                    <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-0.5 line-clamp-2">
                                        {item.message}
                                    </p>
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="text-[10px] text-gray-400">
                                            {formatDistanceToNow(new Date(item.created_at), { addSuffix: true, locale: ru })}
                                        </span>
                                        <div className="flex space-x-3">
                                            {item.link && (
                                                <Link 
                                                    to={item.link} 
                                                    onClick={() => !item.is_read && handleMarkAsRead(item.id)}
                                                    className="text-xs text-teal-custom hover:underline"
                                                >
                                                    Перейти
                                                </Link>
                                            )}
                                            {!item.is_read && (
                                                <button onClick={() => handleMarkAsRead(item.id)} className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                                                    Прочитано
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </Dropdown>
    );
};

export default NotificationMenu;
