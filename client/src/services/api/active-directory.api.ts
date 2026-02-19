import { apiFetch } from './client';

export const syncFromAd = async (): Promise<{ created: number; updated: number; skipped: number }> => {
    return apiFetch<{ created: number; updated: number; skipped: number }>('/active-directory/sync', {
        method: 'POST'
    });
};
