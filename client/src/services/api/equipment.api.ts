
import { _createHistoryLog, apiFetch } from './client';
import { EquipmentItem, RawEquipmentItem, EquipmentItemStatus, PaginatedResponse } from '../../types';
import { populateEquipment } from './populators';
import { parseDate, formatDateForApi } from '../../utils/helpers';

export const getEquipment = async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<EquipmentItem>> => {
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
        const response = await apiFetch<{ data: any[], totalCount: number }>(`/equipment?${queryParams.toString()}`);

        const populatedEquipment = response.data.map(populateEquipment);

        return {
            data: populatedEquipment,
            totalCount: response.totalCount,
        };
    } catch (e) {
        console.error('Failed to fetch equipment from backend', e);
        return {
            data: [],
            totalCount: 0,
        };
    }
};

export const getAssetById = async (id: string): Promise<EquipmentItem> => {
    try {
        const asset = await apiFetch<RawEquipmentItem>(`/equipment/${id}`);
        return populateEquipment(asset);
    } catch (e) {
        console.error("Asset not found", e);
        throw e;
    }
};

export const createAsset = async (newData: Omit<RawEquipmentItem, 'id' | 'created_by_id'>, currentUserId?: string) => {
    // 1. Mandatory Fields Check
    if (!newData.equipment_name || !newData.equipment_name.trim()) {
        throw new Error("Наименование оборудования обязательно для заполнения.");
    }
    if (!newData.equipment_serial_number || !newData.equipment_serial_number.trim()) {
        throw new Error("Серийный номер обязателен для заполнения.");
    }

    // 2. Send to Backend - history is now handled by server
    const body: any = { ...newData };
    if (currentUserId) body.created_by_id = currentUserId;

    const newAsset = await apiFetch<RawEquipmentItem>('/equipment', {
        method: 'POST',
        body: JSON.stringify(body)
    });

    return populateEquipment(newAsset);
};

export const updateAsset = async (updatedData: Partial<RawEquipmentItem> & { id: string }, currentUserId?: string) => {
    // 1. Send to Backend - passing currentUserId as specialist_id for logging
    const body: any = { ...updatedData };
    if (currentUserId) body.specialist_id = currentUserId;

    const updatedAsset = await apiFetch<RawEquipmentItem>(`/equipment/${updatedData.id}`, {
        method: 'PUT',
        body: JSON.stringify(body)
    });

    return populateEquipment(updatedAsset);
};

export const archiveEquipment = async (ids: string[]) => {
    const directories = await apiFetch<any>('/directories');
    const archivedStatus = directories.equipmentStatuses.find((s: any) => s.name === EquipmentItemStatus.Archived);

    if (!archivedStatus) throw new Error(`Статус '${EquipmentItemStatus.Archived}' не найден в справочнике.`);

    const promises = ids.map(id => apiFetch(`/equipment/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status_id: archivedStatus.id, responsible_id: null })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

export const restoreEquipment = async (ids: string[]) => {
    const directories = await apiFetch<any>('/directories');
    const inStockStatus = directories.equipmentStatuses.find((s: any) => s.name === EquipmentItemStatus.InStock);

    if (!inStockStatus) throw new Error(`Статус '${EquipmentItemStatus.InStock}' не найден в справочнике.`);

    const promises = ids.map(id => apiFetch(`/equipment/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status_id: inStockStatus.id, responsible_id: null })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

export const getEquipmentForInitiator = async (initiatorId: string): Promise<EquipmentItem[]> => {
    // We fetch a large number to ensure we see all assets for the initiator, 
    // though ideally there should be a dedicated endpoint /initiators/:id/equipment
    const response = await apiFetch<{ data: any[] }>(`/equipment?page=1&pageSize=1000&responsibleId=${initiatorId}`);
    return response.data.map(populateEquipment);
};
