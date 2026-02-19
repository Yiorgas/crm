import { apiFetch } from './client';
import { ConsumableItem, ConsumableStatus, PaginatedResponse } from '../../types';
import { populateConsumable } from './populators';

export const getConsumables = async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<ConsumableItem>> => {
    const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...filters
    });

    Object.keys(filters).forEach(key => {
        if (filters[key] === undefined || filters[key] === null || filters[key] === '' || filters[key] === 'Все') {
            queryParams.delete(key);
        }
    });

    try {
        const response = await apiFetch<{ data: any[], totalCount: number }>(`/consumables?${queryParams.toString()}`);

        const populated = response.data.map(populateConsumable);
        return {
            data: populated,
            totalCount: response.totalCount,
        };
    } catch (e) {
        console.error('Failed to fetch consumables from backend', e);
        return {
            data: [],
            totalCount: 0,
        };
    }
};

export const getConsumableById = async (id: string): Promise<ConsumableItem> => {
    const data = await apiFetch<any>(`/consumables/${id}`);
    return populateConsumable(data);
};

export const getAvailableConsumables = async (): Promise<ConsumableItem[]> => {
    try {
        const response = await apiFetch<{ data: any[] }>(`/consumables?page=1&pageSize=1000`);
        return response.data
            .filter((c: any) => c.consumable_status !== ConsumableStatus.Archived && c.consumable_quantity > 0)
            .map(populateConsumable);
    } catch (e) {
        console.error('Failed to fetch available consumables', e);
        return [];
    }
};

// New function to fetch all consumables for dictionary/lookup purposes
export const getAllConsumablesDictionary = async (): Promise<ConsumableItem[]> => {
    try {
        const response = await apiFetch<{ data: any[] }>(`/consumables?page=1&pageSize=1000`);
        return response.data.map(populateConsumable);
    } catch (e) {
        console.error('Failed to fetch consumables dictionary', e);
        return [];
    }
};

export const createConsumable = async (newData: Omit<ConsumableItem, 'id' | 'consumable_status' | 'consumable_status_color' | 'type_color' | 'location_color' | 'type_name' | 'location_name'>, specialistId: string) => {
    if (!newData.consumable_name || !newData.consumable_name.trim()) {
        throw new Error("Наименование расходника обязательно для заполнения.");
    }

    const newConsumable = await apiFetch<ConsumableItem>('/consumables', {
        method: 'POST',
        body: JSON.stringify({
            ...newData,
            consumable_status: ConsumableStatus.InStock,
            specialist_id: specialistId
        })
    });

    return populateConsumable(newConsumable);
};

export const updateConsumable = async (updatedData: Partial<ConsumableItem> & { id: string }, specialistId: string) => {
    if (updatedData.consumable_name !== undefined && !updatedData.consumable_name.trim()) {
        throw new Error("Наименование расходника не может быть пустым.");
    }

    const updatedConsumable = await apiFetch<ConsumableItem>(`/consumables/${updatedData.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...updatedData, specialist_id: specialistId })
    });

    return populateConsumable(updatedConsumable);
};

export const archiveConsumables = async (ids: string[]) => {
    const promises = ids.map(id => apiFetch(`/consumables/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ consumable_status: ConsumableStatus.Archived })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

export const restoreConsumables = async (ids: string[]) => {
    const promises = ids.map(id => apiFetch(`/consumables/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ consumable_status: ConsumableStatus.InStock })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

/**
 * Logic for deducting or returning consumables to stock
 * is now handled by the backend during request creation/update.
 * This function is kept as a stub or can be removed if not used elsewhere.
 */
export const processConsumableUsage = (requestId: string, newUsage: { consumable_id: string; quantity: number }[]) => {
    console.log('Consumable usage is now synced via backend.');
};