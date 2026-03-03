import { apiFetch } from './client';
import { DirectoryItem } from '../../types';

// Mapping between frontend camelCase names and backend snake_case table names
const TABLE_MAP: Record<string, string> = {
    requestCategories: 'request_categories',
    requestStatuses: 'request_statuses',
    requestPriorities: 'request_priorities',
    equipmentTypes: 'equipment_types',
    equipmentStatuses: 'equipment_statuses',
    locations: 'locations',
    consumableTypes: 'consumable_types',
    consumableStatuses: 'consumable_statuses',
    instructionCategories: 'instruction_categories',
    instructionStatuses: 'instruction_statuses',
    maintenanceCategories: 'maintenance_categories',
    networkMapCategories: 'network_map_categories',
};

export type DirectoryName = keyof typeof TABLE_MAP;

export const getDirectories = async (): Promise<Record<DirectoryName, DirectoryItem[]>> => {
    try {
        const dirs = await apiFetch<Record<string, DirectoryItem[]>>('/directories');
        return dirs as Record<DirectoryName, DirectoryItem[]>;
    } catch (e) {
        console.error('Failed to fetch directories', e);
        // Return empty structure to prevent crashes
        return Object.keys(TABLE_MAP).reduce((acc, key) => {
            acc[key as DirectoryName] = [];
            return acc;
        }, {} as Record<DirectoryName, DirectoryItem[]>);
    }
};

export const createDirectoryItem = async (dirName: DirectoryName, name: string, color: string) => {
    const table = TABLE_MAP[dirName];
    if (!table) throw new Error(`Unknown directory: ${dirName}`);

    const newItem = await apiFetch<DirectoryItem>(`/directories/${table}`, {
        method: 'POST',
        body: JSON.stringify({ name, color })
    });

    return newItem;
};

export const updateDirectoryItem = async (dirName: DirectoryName, updatedItem: DirectoryItem) => {
    const table = TABLE_MAP[dirName];
    if (!table) throw new Error(`Unknown directory: ${dirName}`);

    const result = await apiFetch<DirectoryItem>(`/directories/${table}/${updatedItem.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: updatedItem.name, color: updatedItem.color })
    });

    return result;
};

export const deleteDirectoryItem = async (dirName: DirectoryName, itemId: string) => {
    const table = TABLE_MAP[dirName];
    if (!table) throw new Error(`Unknown directory: ${dirName}`);

    await apiFetch(`/directories/${table}/${itemId}`, {
        method: 'DELETE'
    });

    return { success: true };
};
