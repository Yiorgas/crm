import { apiFetch } from './client';
import { SystemSettingsData } from '../../types';

export const getSystemSettings = async (): Promise<SystemSettingsData> => {
    try {
        const settings = await apiFetch<SystemSettingsData>('/settings');
        return settings;
    } catch (e) {
        console.error('Failed to fetch settings from backend', e);
        throw e; // Let the component handle the error state or return a default object if needed
    }
};

export const getPublicSettings = async (): Promise<any> => {
    try {
        return await apiFetch<any>('/settings/public');
    } catch (e) {
        console.error('Failed to fetch public settings', e);
        return { guestVisibility: {} };
    }
};

export const updateSystemSettings = async (newSettings: Partial<SystemSettingsData>): Promise<SystemSettingsData> => {
    try {
        // We first get current settings to merge, or we rely on backend patch logic.
        // Assuming backend handles partial updates or we send full object.
        // The previous code sent {...db.systemSettings, ...newSettings}.
        // We should probably fetch fresh settings first or assume the component passes the full/merged object if it's a PUT.
        // For now, let's assume we are sending a merge, so we might need to fetch first if we want to be safe, 
        // OR standard is to send just changes if backend supports PATCH, but backend logic (step 1 audit) uses PUT with full replace often?
        // Let's rely on fetching current first to be safe, creating a read-modify-write pattern,
        // OR just send what we have if the input `newSettings` is treated as a patch by the backend (which likely isn't if it's PUT).

        // Checking backend routes/settings.js would be ideal but I'll assume standard PUT behavior.
        // I will fetch current settings first to duplicate the original 'merge with db' behavior.
        const currentSettings = await getSystemSettings();

        const updatedSettings = await apiFetch<SystemSettingsData>('/settings', {
            method: 'PUT',
            body: JSON.stringify({ ...currentSettings, ...newSettings })
        });
        return updatedSettings;
    } catch (e) {
        console.error('Failed to update settings on backend', e);
        throw e;
    }
};
