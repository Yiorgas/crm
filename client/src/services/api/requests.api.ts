
import { apiFetch, API_BASE_URL } from './client';
import { DetailedRequestItem, RawRequestItem, RequestStatus, PaginatedResponse, RequestPriority, FILTER_ALL, UsedConsumable } from '../../types';
import { formatDateForApi, parseDate } from '../../utils/helpers';
import { populateRequest } from './populators';
import { createNotification } from './notifications.api';
import { processConsumableUsage } from './consumables.api';

// ... (resolveClosingDate remains same)
// resolveClosingDate removed

export const getRequests = async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<DetailedRequestItem>> => {
    // Format dates to ISO strings to avoid timezone parsing issues on backend
    const formattedFilters = { ...filters };
    Object.keys(formattedFilters).forEach(key => {
        const val = formattedFilters[key];
        if (val instanceof Date) {
            formattedFilters[key] = val.toISOString();
        }
    });

    // Build query string from filters and pagination
    const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...formattedFilters
    });

    // Remove empty filters
    Object.keys(filters).forEach(key => {
        if (filters[key] === undefined || filters[key] === null || filters[key] === '') {
            queryParams.delete(key);
        }
    });

    try {
        const response = await apiFetch<{ data: any[], totalCount: number }>(`/requests?${queryParams.toString()}`);

        // Map backend data to DetailedRequestItem
        const processedRequests: DetailedRequestItem[] = response.data.map(req => {
            const populated = populateRequest(req);
            return {
                ...populated,
                initiator_name: req.initiator_name || populated.initiator_name,
                specialist_name: req.specialist_name || populated.specialist_name,
                category_name: req.category_name || populated.category_name,
                priority_name: req.priority_name || populated.priority_name,
                status_name: req.status_name || populated.status_name,
                category_color: req.category_color || populated.category_color,
                priority_color: req.priority_color || populated.priority_color,
                status_color: req.status_color || populated.status_color,
            };
        });

        return {
            data: processedRequests,
            totalCount: response.totalCount
        };
    } catch (e) {
        console.error('Failed to fetch requests from backend', e);
        return {
            data: [],
            totalCount: 0
        };
    }
};

export const getRequestById = async (id: string): Promise<DetailedRequestItem> => {
    try {
        const req = await apiFetch<any>(`/requests/${id}`);
        const populated = populateRequest(req);

        // Normalize attachment URLs
        const serverRoot = API_BASE_URL.replace('/api', '');
        const attachments = (req.attachments || []).map((att: any) => ({
            ...att,
            attachment_url: att.attachment_url.startsWith('http') ? att.attachment_url : `${serverRoot}${att.attachment_url}`
        }));

        const used_consumables: UsedConsumable[] = (req.consumables || []).map((c: any) => ({
            consumable_id: c.consumable_id,
            consumable_name: c.consumable_name,
            quantity_used: c.quantity_used,
            unit: c.consumable_unit || 'шт.'
        }));

        return {
            ...populated,
            initiator_name: req.initiator_name || populated.initiator_name,
            specialist_name: req.specialist_name || populated.specialist_name,
            category_name: req.category_name || populated.category_name,
            priority_name: req.priority_name || populated.priority_name,
            status_name: req.status_name || populated.status_name,
            category_color: req.category_color || populated.category_color,
            priority_color: req.priority_color || populated.priority_color,
            status_color: req.status_color || populated.status_color,
            attachments,
            used_consumables
        };
    } catch (e) {
        console.error('Failed to fetch request by ID', e);
        throw e;
    }
};

export const getRecentRequests = async (limit: number): Promise<DetailedRequestItem[]> => {
    try {
        const allRequests = await apiFetch<any[]>('/requests');
        const recent = allRequests.slice(0, limit).map(req => populateRequest(req));
        return recent;
    } catch (e) {
        console.error('Failed to fetch recent requests', e);
        return [];
    }
};

export const createRequest = async (
    newRequestData: Omit<RawRequestItem, 'id' | 'request_number'>,
    consumablesToUse?: { consumable_id: string; quantity: number }[]
) => {
    // 1. Send to Backend with consumables
    const createdRequest = await apiFetch<RawRequestItem>('/requests', {
        method: 'POST',
        body: JSON.stringify({
            ...newRequestData,
            consumables: consumablesToUse
        })
    });

    // 2. Trigger Notification
    createNotification(
        'Новая заявка',
        `Создана заявка ${createdRequest.request_number}: ${createdRequest.request_theme}`,
        'info',
        `/requests?viewId=${createdRequest.id}`
    );

    return populateRequest(createdRequest);
};

export const updateRequest = async (
    updatedData: Partial<RawRequestItem> & { id: string },
    consumablesToUse?: { consumable_id: string; quantity: number }[]
) => {
    // 1. Send to Backend with consumables
    const updatedRequest = await apiFetch<RawRequestItem>(`/requests/${updatedData.id}`, {
        method: 'PUT',
        body: JSON.stringify({
            ...updatedData,
            consumables: consumablesToUse
        })
    });

    // 3. Check status change for notification
    if (updatedData.status_id) {
        createNotification(
            'Статус изменен',
            `Заявка ${updatedRequest.request_number} обновлена`,
            'info',
            `/requests?viewId=${updatedRequest.id}`
        );
    }

    return populateRequest(updatedRequest);
};

export const updateRequestsStatus = async (ids: string[], newStatusId: string) => {
    // const status = db.requestStatuses.find(s => s.id === newStatusId);

    // Use new bulk endpoint
    await apiFetch('/requests/bulk-status', {
        method: 'PATCH',
        body: JSON.stringify({ ids, status_id: newStatusId })
    });

    createNotification(
        'Массовое обновление',
        `Статус ${ids.length} заявок успешно обновлен`,
        'success',
        '/requests'
    );

    return { success: true, count: ids.length };
};

export const archiveRequests = async (ids: string[]) => {
    // 1. Get directories to find the "Archived" status ID reliably
    const directories = await apiFetch<any>('/directories');
    const archivedStatus = directories.requestStatuses.find((s: any) => s.name === RequestStatus.Archived);

    if (!archivedStatus) throw new Error(`Статус '${RequestStatus.Archived}' не найден в справочнике.`);
    return updateRequestsStatus(ids, archivedStatus.id);
};

export const restoreRequests = async (ids: string[]) => {
    // 1. Get directories to find the "Closed" status ID reliably
    const directories = await apiFetch<any>('/directories');
    const closedStatus = directories.requestStatuses.find((s: any) => s.name === RequestStatus.Closed);

    if (!closedStatus) throw new Error(`Статус '${RequestStatus.Closed}' не найден в справочнике.`);
    return updateRequestsStatus(ids, closedStatus.id);
};

export const exportRequestsCsv = async (filters: Record<string, any>) => {
    const queryParams = new URLSearchParams(filters);
    Object.keys(filters).forEach(key => {
        if (filters[key] === undefined || filters[key] === null || filters[key] === '' || filters[key] === FILTER_ALL) {
            queryParams.delete(key);
        }
    });

    const response = await fetch(`${API_BASE_URL}/export/requests?${queryParams.toString()}`, {
        credentials: 'include',
    });

    if (!response.ok) throw new Error('Export failed');

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `requests_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
};

export const exportRequestPdf = async (id: string, requestNumber: string) => {
    const response = await fetch(`${API_BASE_URL}/export/pdf/request/${id}`, {
        credentials: 'include',
    });

    if (!response.ok) throw new Error('PDF export failed');

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank');
};

export const deleteRequest = async (id: string) => {
    // 1. Notify backend
    await apiFetch(`/requests/${id}`, { method: 'DELETE' });

    // 2. Local cleanup
    // 2. Local cleanup
    // processConsumableUsage(id, []); // Handled by backend now
    // db.request_attachments = db.request_attachments.filter(att => att.request_id !== id);

    return { success: true };
};

export const getRequestsForInitiator = async (initiatorId: string): Promise<DetailedRequestItem[]> => {
    const response = await apiFetch<{ data: any[] }>(`/requests?page=1&pageSize=1000&initiatorId=${initiatorId}`);
    return response.data.map(populateRequest);
};