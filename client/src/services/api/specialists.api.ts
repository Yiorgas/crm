import { apiFetch, API_BASE_URL } from '@/services/api/client';
import { Specialist } from '@/types';

export const getSpecialists = async (): Promise<Specialist[]> => {
    try {
        const specialists = await apiFetch<Specialist[]>('/specialists');
        return specialists;
    } catch (e) {
        console.error('Failed to fetch specialists', e);
        return [];
    }
};

export const getSpecialistById = async (id: string): Promise<Specialist> => {
    return apiFetch<Specialist>(`/specialists/${id}`);
};

export const authenticateSpecialist = async (login: string, pass: string): Promise<Specialist> => {
    try {
        const response = await apiFetch<{ token: string, user: Specialist }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ login, password: pass })
        });

        // Token is now stored in HttpOnly cookie
        // localStorage.setItem('authToken', response.token);

        return response.user;
    } catch (e: any) {
        throw new Error(e.message || 'Ошибка авторизации');
    }
};

export const createSpecialist = async (newData: Omit<Specialist, 'id' | 'specialist_status_color' | 'specialist_last_login_at'>) => {
    const newSpecialist = await apiFetch<Specialist>('/specialists', {
        method: 'POST',
        body: JSON.stringify(newData)
    });
    return newSpecialist;
};

export const updateSpecialist = async (updatedData: Partial<Specialist> & { id: string }) => {
    const updatedSpecialist = await apiFetch<Specialist>(`/specialists/${updatedData.id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedData)
    });
    return updatedSpecialist;
};

export const deleteSpecialist = async (specialistId: string) => {
    await apiFetch(`/specialists/${specialistId}`, { method: 'DELETE' });
    return { success: true };
};

export const uploadSpecialistAvatar = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);


    const response = await fetch(`${API_BASE_URL}/specialists/upload-avatar`, {
        method: 'POST',
        credentials: 'include',
        body: formData
    });

    if (!response.ok) throw new Error('Upload failed');
    const { url } = await response.json();
    return url;
};
