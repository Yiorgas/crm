import { apiFetch } from './client';
import { NotificationItem } from '../../types';

export const getNotifications = async (): Promise<NotificationItem[]> => {
    try {
        const notifications = await apiFetch<NotificationItem[]>('/notifications');
        return notifications;
    } catch (e) {
        console.error('Failed to fetch notifications', e);
        return [];
    }
};

export const markNotificationAsRead = async (id: string) => {
    try {
        await apiFetch(`/notifications/${id}/read`, { method: 'PUT' });
    } catch (e) {
        console.error('Failed to mark notification as read', e);
    }
    return { success: true };
};

export const markAllNotificationsAsRead = async () => {
    try {
        await apiFetch('/notifications/read-all', { method: 'PUT' });
    } catch (e) {
        console.error('Failed to mark all notifications as read', e);
    }
    return { success: true };
};

// Helper to create notification (for future use or simulation)
export const createNotification = async (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error', link?: string) => {
    try {
        // We fire-and-forget the notification creation to the backend
        // Ideally backend handles this via WebSocket or similar, but for now we just POST it
        // so it persists on reload.
        const newNotif = await apiFetch<NotificationItem>('/notifications', {
            method: 'POST',
            body: JSON.stringify({ title, message, type, link })
        });

        // Dispatch event to notify UI components (like the bell icon) to refresh
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('notification-update'));
        }

        return newNotif;
    } catch (e) {
        console.error('Failed to create notification on backend', e);
        // Fallback: Dispatch event purely client-side so user sees it even if backend fails
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('notification-fallback', {
                detail: { title, message, type, link }
            }));
        }
    }
};
