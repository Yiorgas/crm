
import { apiFetch } from './client';
import { Initiator, PaginatedResponse } from '../../types';

export const getInitiators = async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<Initiator>> => {
    const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...filters
    });

    Object.keys(filters).forEach(key => {
        if (filters[key] === undefined || filters[key] === null || filters[key] === '') {
            queryParams.delete(key);
        }
    });

    try {
        const response = await apiFetch<{ data: Initiator[], totalCount: number }>(`/initiators?${queryParams.toString()}`);
        return {
            data: response.data,
            totalCount: response.totalCount,
        };
    } catch (e) {
        console.error('Failed to fetch initiators', e);
        return {
            data: [],
            totalCount: 0,
        };
    }
};

export const getInitiatorById = async (id: string): Promise<Initiator> => {
    return apiFetch<Initiator>(`/initiators/${id}`);
};

export const createInitiator = async (newData: Omit<Initiator, 'id' | 'is_archived'>) => {
    const newInitiator = await apiFetch<Initiator>('/initiators', {
        method: 'POST',
        body: JSON.stringify(newData)
    });
    return newInitiator;
};

export const updateInitiator = async (updatedData: Partial<Initiator> & { id: string }) => {
    const updatedInitiator = await apiFetch<Initiator>(`/initiators/${updatedData.id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedData)
    });
    return updatedInitiator;
};

export const archiveInitiators = async (ids: string[]) => {
    const promises = ids.map(id => apiFetch(`/initiators/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_archived: true })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

export const restoreInitiators = async (ids: string[]) => {
    const promises = ids.map(id => apiFetch(`/initiators/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_archived: false })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};
