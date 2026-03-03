import {
    ConsumableStatus,
} from '../../types';

export const API_BASE_URL = '/api';

const isDev = import.meta.env.DEV;

export const apiFetch = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    if (isDev) console.log(`[API] Requesting: ${endpoint}`);

    // Token is now handled via HttpOnly Cookies
    // Don't set Content-Type for FormData — browser sets it with boundary
    const isFormData = options?.body instanceof FormData;
    const headers = {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...options?.headers,
    } as Record<string, string>;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: 'include', // Ensure cookies are sent
    });

    if (response.status === 401 || response.status === 403) {
        // If unauthorized, clear local session data
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('specialist');
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (isDev) console.error(`[API] Error on ${endpoint}:`, errorData.error);
        throw new Error(errorData.error || `API Error: ${response.statusText}`);
    }

    const data = await response.json();
    if (isDev) console.log(`[API] Success on ${endpoint}`);
    return data;
};

export type DirectoryName =
    | 'requestCategories'
    | 'requestStatuses'
    | 'requestPriorities'
    | 'equipmentTypes'
    | 'equipmentStatuses'
    | 'locations'
    | 'consumableTypes'
    | 'consumableStatuses'
    | 'instructionCategories'
    | 'instructionStatuses'
    | 'maintenanceCategories'
    | 'networkMapCategories';

export const findById = <T extends { id: string }>(table: T[], id: string | null | undefined): T | undefined => {
    if (!id) return undefined;
    return table.find(item => item.id === id);
}

export const _getConsumableStatus = (quantity: number, minStock: number, currentStatus: ConsumableStatus): ConsumableStatus => {
    if (currentStatus === ConsumableStatus.Archived) {
        return ConsumableStatus.Archived;
    }
    if (quantity <= 0) {
        return ConsumableStatus.OutOfStock;
    }
    if (quantity <= minStock) {
        return ConsumableStatus.LowStock;
    }
    return ConsumableStatus.InStock;
};

export const _createHistoryLog = async (
    target_id: string,
    target_type: 'equipment' | 'consumable',
    specialist_id: string,
    action: string,
    details: string,
    linked_entity_id?: string,
    linked_entity_type?: 'request' | 'equipment'
) => {
    try {
        await apiFetch('/history', {
            method: 'POST',
            body: JSON.stringify({
                target_id,
                target_type,
                specialist_id,
                action,
                details,
                linked_entity_id,
                linked_entity_type
            })
        });
        if (isDev) console.log(`[History] Logged ${action} for ${target_type} ${target_id}`);
    } catch (e) {
        if (isDev) console.error('Failed to save history log to backend', e);
    }
};

