import { apiFetch } from './client';
import { KpiData, ChartDataItem } from '../../types';

export const getRequestsKpi = async (startDate: Date | null, endDate: Date | null): Promise<KpiData> => {
    const query = new URLSearchParams();
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<KpiData>(`/analytics/kpi?${query.toString()}`);
    } catch (e) {
        console.error('Failed to fetch requests KPI', e);
        return {
            avgResolutionTime: 'Нет данных',
            peakHour: 'Нет данных',
            firstContactResolution: 0,
            topPerformer: 'Нет данных'
        };
    }
};

export const getRequestCountByCategory = async (startDate: Date | null, endDate: Date | null): Promise<ChartDataItem[]> => {
    const query = new URLSearchParams({ groupBy: 'category' });
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<ChartDataItem[]>(`/dashboard/requests-summary?${query.toString()}`);
    } catch (e) {
        return [];
    }
};

export const getRequestDynamics = async (startDate: Date | null, endDate: Date | null): Promise<{ name: string; created: number; closed: number }[]> => {
    const query = new URLSearchParams();
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        const data = await apiFetch<any[]>(`/analytics/dynamics?${query.toString()}`);
        return data.map(item => ({
            ...item,
            name: new Date(item.name).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
        }));
    } catch (e) {
        return [];
    }
};

export const getTopInitiators = async (startDate: Date | null, endDate: Date | null): Promise<ChartDataItem[]> => {
    const query = new URLSearchParams();
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<ChartDataItem[]>(`/analytics/top-initiators?${query.toString()}`);
    } catch (e) {
        return [];
    }
};

export const getRequestsByDepartment = async (startDate: Date | null, endDate: Date | null): Promise<ChartDataItem[]> => {
    const query = new URLSearchParams();
    if (startDate) query.append('startDate', startDate.toISOString());
    if (endDate) query.append('endDate', endDate.toISOString());

    try {
        return await apiFetch<ChartDataItem[]>(`/analytics/by-department?${query.toString()}`);
    } catch (e) {
        return [];
    }
};
