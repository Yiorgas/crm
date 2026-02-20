import { API_BASE_URL } from './client';

export interface ImportResult {
    success: boolean;
    imported: number;
    skipped: number;
    errors: number;
    details: {
        imported: Array<{ row: number; id: string; request_number: string }>;
        skipped: Array<{ row: number; reason: string }>;
        errors: Array<{ row: number; error: string }>;
    };
}

export const importRequestsFromFile = async (file: File): Promise<ImportResult> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/import/requests`, {
        method: 'POST',
        body: formData,
        credentials: 'include', // Send auth cookies
        // Note: Do NOT set Content-Type header – browser sets it automatically with boundary
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Ошибка импорта: ${response.statusText}`);
    }

    return response.json();
};
