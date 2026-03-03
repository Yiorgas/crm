import { apiFetch } from '@/services/api/client';
import { NetworkMapCategory, NetworkMapLibraryElement } from '@/types/networkMapTypes';

// ========================
// CATEGORIES
// ========================

export const getCategories = async (): Promise<NetworkMapCategory[]> => {
    return apiFetch<NetworkMapCategory[]>('/network-library/categories');
};

export const createCategory = async (data: { name: string; slug: string; icon?: string }): Promise<NetworkMapCategory> => {
    return apiFetch<NetworkMapCategory>('/network-library/categories', {
        method: 'POST',
        body: JSON.stringify(data),
    });
};

export const updateCategory = async (id: string, data: { name?: string; icon?: string }): Promise<NetworkMapCategory> => {
    return apiFetch<NetworkMapCategory>(`/network-library/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
};

export const deleteCategory = async (id: string): Promise<void> => {
    await apiFetch(`/network-library/categories/${id}`, { method: 'DELETE' });
};

// ========================
// ELEMENTS
// ========================

export const getElements = async (categoryId?: string): Promise<NetworkMapLibraryElement[]> => {
    const url = categoryId
        ? `/network-library/elements?categoryId=${categoryId}`
        : '/network-library/elements';
    return apiFetch<NetworkMapLibraryElement[]>(url);
};

export const createElement = async (formData: FormData): Promise<NetworkMapLibraryElement> => {
    return apiFetch<NetworkMapLibraryElement>('/network-library/elements', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header — browser sets it with boundary for multipart
    });
};

export const updateElement = async (id: string, formData: FormData): Promise<NetworkMapLibraryElement> => {
    return apiFetch<NetworkMapLibraryElement>(`/network-library/elements/${id}`, {
        method: 'PUT',
        body: formData,
    });
};

export const deleteElement = async (id: string): Promise<void> => {
    await apiFetch(`/network-library/elements/${id}`, { method: 'DELETE' });
};
