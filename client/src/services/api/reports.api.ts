import { apiFetch, findById } from './client';
import {
    ReportConfig, RequestStatus, EquipmentItemStatus, ConsumableStatus, DirectoryItem
} from '../../types';
import { populateRequest, populateEquipment, populateConsumable } from './populators';
import { parseDate } from '../../utils/helpers';


// --- Main Report Generation ---

export const generateReport = async (config: ReportConfig): Promise<any[]> => {
    let rawData: any[] = [];
    let populatedData: any[] = [];
    const filters = config.filters;

    try {
        // 1. Get and Filter Data
        if (config.source === 'requests') {
            // Fetch all requests for reporting (using high pageSize)
            const response = await apiFetch<{ data: any[] }>(`/requests?page=1&pageSize=100000`);
            const allRequests = response.data.map(populateRequest);

            rawData = allRequests.filter(item => {
                const reqCreationDate = parseDate(item.request_created_at);
                return (
                    (filters.status === 'Все' ? item.status_name !== RequestStatus.Archived : item.status_name === filters.status) &&
                    (filters.priority === 'Все' || item.priority_name === filters.priority) &&
                    (filters.specialist === 'Все' || item.specialist_name === filters.specialist) &&
                    (!filters.creationDateFrom || (reqCreationDate && reqCreationDate >= filters.creationDateFrom)) &&
                    (!filters.creationDateTo || (reqCreationDate && reqCreationDate <= filters.creationDateTo))
                );
            });
        }
        else if (config.source === 'equipment') {
            const response = await apiFetch<{ data: any[] }>(`/equipment?page=1&pageSize=100000`);
            const allEquipment = response.data.map(populateEquipment);

            const directories = await apiFetch<{ equipmentTypes: DirectoryItem[], locations: DirectoryItem[] }>('/directories');

            rawData = allEquipment.filter(item => {
                const itemAddedDate = parseDate(item.equipment_added_at);
                const type = findById(directories.equipmentTypes, item.type_id);
                const location = findById(directories.locations, item.location_id);
                return (
                    (filters.status === 'Все' ? item.status_name !== EquipmentItemStatus.Archived : item.status_name === filters.status) &&
                    (filters.type === 'Все' || type?.name === filters.type) &&
                    (filters.location === 'Все' || location?.name === filters.location) &&
                    (!filters.addedDateFrom || (itemAddedDate && itemAddedDate >= filters.addedDateFrom)) &&
                    (!filters.addedDateTo || (itemAddedDate && itemAddedDate <= filters.addedDateTo))
                );
            });
        }
        else if (config.source === 'consumables') {
            const response = await apiFetch<{ data: any[] }>(`/consumables?page=1&pageSize=100000`);
            const allConsumables = response.data.map(populateConsumable);

            const directories = await apiFetch<{ consumableTypes: DirectoryItem[], locations: DirectoryItem[] }>('/directories');

            rawData = allConsumables.filter(item => {
                const lastUpdateDate = parseDate(item.consumable_last_update_at);
                const type = findById(directories.consumableTypes, item.type_id);
                const location = findById(directories.locations, item.location_id);
                return (
                    (filters.status === 'Все' ? item.consumable_status !== ConsumableStatus.Archived : item.consumable_status === filters.status) &&
                    (filters.type === 'Все' || type?.name === filters.type) &&
                    (filters.location === 'Все' || location?.name === filters.location) &&
                    (!filters.lastUpdateDateFrom || (lastUpdateDate && lastUpdateDate >= filters.lastUpdateDateFrom)) &&
                    (!filters.lastUpdateDateTo || (lastUpdateDate && lastUpdateDate <= filters.lastUpdateDateTo))
                );
            });
        }

        // 2. Select Fields
        populatedData = rawData.map(item => {
            const row: { [key: string]: any } = {};
            for (const field of config.fields) {
                row[field] = (item as any)[field];
            }
            return row;
        });

        return populatedData;
    } catch (e) {
        console.error("Failed to generate report", e);
        throw e;
    }
};