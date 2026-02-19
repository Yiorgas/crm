
import { apiFetch, API_BASE_URL } from './client';
import { InstructionItem, RawInstructionItem, InstructionStatus, PaginatedResponse, InstructionScreenshot } from '../../types';
import { populateInstruction } from './populators';

export const getInstructions = async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<InstructionItem>> => {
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
        const response = await apiFetch<{ data: any[], totalCount: number }>(`/instructions?${queryParams.toString()}`);

        const populated = response.data.map(populateInstruction);

        return {
            data: populated,
            totalCount: response.totalCount,
        };
    } catch (e) {
        console.error('Failed to fetch instructions or screenshots', e);
        return {
            data: [],
            totalCount: 0,
        };
    }
};

export const createInstruction = async (
    newData: Omit<RawInstructionItem, 'id'>,
    screenshots: string[] = [] // Array of URLs
) => {
    const newInstruction = await apiFetch<RawInstructionItem>('/instructions', {
        method: 'POST',
        body: JSON.stringify({ ...newData, screenshots })
    });

    return populateInstruction(newInstruction);
};

export const updateInstruction = async (
    updatedData: Partial<RawInstructionItem> & { id: string },
    screenshots?: string[] // Optional new list of URLs
) => {
    const updatedInstruction = await apiFetch<RawInstructionItem>(`/instructions/${updatedData.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...updatedData, screenshots })
    });

    return populateInstruction(updatedInstruction);
};

export const archiveInstruction = async (ids: string[]) => {
    const directories = await apiFetch<any>('/directories');
    const archivedStatus = directories.instructionStatuses.find((s: any) => s.name === InstructionStatus.Archived);

    if (!archivedStatus) throw new Error("Статус 'Архивирована' не найден.");

    const promises = ids.map(id => apiFetch(`/instructions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status_id: archivedStatus.id })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

export const restoreInstruction = async (ids: string[]) => {
    const directories = await apiFetch<any>('/directories');
    const activeStatus = directories.instructionStatuses.find((s: any) => s.name === InstructionStatus.Active);

    if (!activeStatus) throw new Error("Статус 'Активна' не найден.");

    const promises = ids.map(id => apiFetch(`/instructions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status_id: activeStatus.id })
    }));
    await Promise.all(promises);
    return { success: true, count: ids.length };
};

export const uploadInstructionScreenshot = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);


    const response = await fetch(`${API_BASE_URL}/instructions/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData
    });

    if (!response.ok) throw new Error('Upload failed');
    const { url } = await response.json();
    return url;
};
