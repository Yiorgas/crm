
import { apiFetch } from './client';



export interface SearchResultItem {
    id: string;
    type: 'request' | 'equipment' | 'specialist' | 'consumable';
    title: string;
    subtitle: string;
    link: string;
}

export const globalSearch = async (query: string): Promise<SearchResultItem[]> => {
    if (!query || query.length < 2) return [];

    try {
        const results = await apiFetch<SearchResultItem[]>(`/search?q=${encodeURIComponent(query)}`);
        return results;
    } catch (e) {
        console.error('Global search failed', e);
        return [];
    }
};
