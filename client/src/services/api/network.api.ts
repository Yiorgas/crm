
import { apiFetch } from '@/services/api/client';
import { NetworkNode, NetworkLink, NetworkWall } from '@/types';

export interface NetworkMapData {
    nodes: NetworkNode[];
    links: NetworkLink[];
    walls: NetworkWall[];
}

/**
 * Получает полное состояние карты сети.
 */
export const getNetworkMap = async (): Promise<NetworkMapData> => {
    try {
        const data = await apiFetch<NetworkMapData>('/network');
        return data;
    } catch (e) {
        console.error('Failed to fetch network map from backend', e);
        return {
            nodes: [],
            links: [],
            walls: []
        };
    }
};

/**
 * Сохраняет полное состояние карты сети.
 */
export const saveNetworkMap = async (data: NetworkMapData): Promise<{ success: boolean }> => {
    try {
        await apiFetch('/network', {
            method: 'POST',
            body: JSON.stringify(data)
        });

        return { success: true };
    } catch (e) {
        console.error('Failed to save network map to backend', e);
        return { success: false };
    }
};

/**
 * Очищает карту сети.
 */
export const clearNetworkMap = async (): Promise<{ success: boolean }> => {
    return saveNetworkMap({ nodes: [], links: [], walls: [] });
};
