
import { apiFetch } from './client';
import { MaintenanceTaskItem, RawMaintenanceTask, PaginatedResponse, MaintenanceStatus } from '../../types';
import { populateMaintenance } from './populators';
import { parseDate } from '../../utils/helpers';
import { createNotification } from './notifications.api';

export const getMaintenanceTasks = async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<MaintenanceTaskItem>> => {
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
        const response = await apiFetch<{ data: any[], totalCount: number }>(`/maintenance?${queryParams.toString()}`);

        const populated = response.data.map(populateMaintenance);

        return {
            data: populated,
            totalCount: response.totalCount,
        };
    } catch (e) {
        console.error('Failed to fetch maintenance tasks', e);
        return {
            data: [],
            totalCount: 0,
        };
    }
};

export const getMaintenanceTaskById = async (id: string): Promise<MaintenanceTaskItem | undefined> => {
    try {
        const task = await apiFetch<RawMaintenanceTask>(`/maintenance/${id}`);
        return populateMaintenance(task);
    } catch (e) {
        console.error("Maintenance task not found", e);
        return undefined;
    }
};

export const createMaintenanceTask = async (newData: Omit<RawMaintenanceTask, 'id' | 'status'>) => {
    const newTask = await apiFetch<RawMaintenanceTask>('/maintenance', {
        method: 'POST',
        body: JSON.stringify({
            ...newData,
            status: MaintenanceStatus.Scheduled
        })
    });

    createNotification(
        'Запланированы работы',
        `Новая задача: ${newTask.title}`,
        'warning',
        `/maintenance?viewId=${newTask.id}`
    );

    return populateMaintenance(newTask);
};

export const updateMaintenanceTask = async (updatedData: Partial<RawMaintenanceTask> & { id: string }) => {
    const updatedTask = await apiFetch<RawMaintenanceTask>(`/maintenance/${updatedData.id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedData)
    });
    return populateMaintenance(updatedTask);
};

export const archiveMaintenanceTask = async (ids: string[]) => {
    const promises = ids.map(id => apiFetch(`/maintenance/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: MaintenanceStatus.Archived })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

export const restoreMaintenanceTask = async (ids: string[]) => {
    const promises = ids.map(id => apiFetch(`/maintenance/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: MaintenanceStatus.Scheduled })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};
