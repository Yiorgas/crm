import { apiFetch } from './client';
import { HistoryLogItem } from '../../types';

export const getHistoryForTarget = async (targetId: string, targetType?: string): Promise<HistoryLogItem[]> => {
    try {
        const url = targetType
            ? `/history/${targetId}?target_type=${targetType}`
            : `/history/${targetId}`;
        const logs = await apiFetch<HistoryLogItem[]>(url);
        return logs;
    } catch (e) {
        console.error('Failed to fetch history from backend', e);
        return [];
    }
};
