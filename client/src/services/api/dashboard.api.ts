

import { apiFetch } from './client';
import { ChartDataItem, StatItem } from '../../types';

export const getRequestStats = async (startDate?: Date | null, endDate?: Date | null): Promise<StatItem[]> => {
    const query = new URLSearchParams();
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<StatItem[]>(`/dashboard/stats?${query.toString()}`);
    } catch (e) {
        console.error('Failed to fetch request stats', e);
        return [];
    }
};

export const getRequestsChartData = async (startDate: Date | null, endDate: Date | null): Promise<ChartDataItem[]> => {
    // For now, reuse the summary logic or implement dedicated dynamics on backend
    return getRequestSummary('status', startDate, endDate);
};

export const getRequestSummary = async (
    groupBy: 'category' | 'status' | 'specialist',
    startDate?: Date | null,
    endDate?: Date | null
): Promise<ChartDataItem[]> => {
    const query = new URLSearchParams({ groupBy });
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<ChartDataItem[]>(`/dashboard/requests-summary?${query.toString()}`);
    } catch (e) {
        console.error('Failed to fetch request summary', e);
        return [];
    }
};

export const getEquipmentSummary = async (
    groupBy: 'type' | 'status' | 'location',
    startDate?: Date | null,
    endDate?: Date | null
): Promise<ChartDataItem[]> => {
    const query = new URLSearchParams({ groupBy });
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<ChartDataItem[]>(`/dashboard/equipment-summary?${query.toString()}`);
    } catch (e) {
        console.error('Failed to fetch equipment summary', e);
        return [];
    }
};


export const getConsumablesSummary = async (
    groupBy: 'type' | 'status' | 'location',
    startDate?: Date | null,
    endDate?: Date | null
): Promise<ChartDataItem[]> => {
    const query = new URLSearchParams({ groupBy });
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<ChartDataItem[]>(`/dashboard/consumables-summary?${query.toString()}`);
    } catch (e) {
        console.error('Failed to fetch consumables summary', e);
        return [];
    }
};