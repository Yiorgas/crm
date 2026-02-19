

import { CSSProperties } from 'react';
import { SpecialistStatus } from '../types';
import { isValid, format } from 'date-fns';
import parseISO from 'date-fns/parseISO';
import ru from 'date-fns/locale/ru';

/**
 * Parses a date string (ISO or legacy) or Date object into a Date object.
 * @param dateInput - The date to parse.
 * @returns A Date object or null if invalid.
 */
export const parseDate = (dateInput?: string | Date | null): Date | null => {
    if (!dateInput) return null;
    if (dateInput instanceof Date) return isValid(dateInput) ? dateInput : null;

    if (typeof dateInput === 'string') {
        // Try parsing ISO first (most common now)
        let date = parseISO(dateInput);
        if (isValid(date)) return date;

        // Fallback for legacy format "dd.MM.yyyy HH:mm" or "dd.MM.yyyy"
        if (dateInput.includes('.')) {
            const parts = dateInput.split(' ')[0].split('.');
            if (parts.length === 3) {
                const timePart = dateInput.split(' ')[1];
                const [hours, minutes] = timePart ? timePart.split(':').map(Number) : [0, 0];
                date = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]), hours, minutes);
                if (isValid(date)) return date;
            }
        }
    }
    return null;
};

export const parseDateForPicker = parseDate;

/**
 * Formats a Date object to ISO string for API storage.
 */
export const formatDateForApi = (date: Date | null, includeTime: boolean = true): string | undefined => {
    if (!date || !isValid(date)) return undefined;
    return date.toISOString();
};

/**
 * Formats a date string (ISO) to a readable string for UI display (e.g. "20.05.2025 14:30").
 */
export const formatDateForDisplay = (dateInput?: string | Date | null, includeTime: boolean = true): string => {
    const date = parseDate(dateInput);
    if (!date) return '—';
    return format(date, includeTime ? 'dd.MM.yyyy HH:mm' : 'dd.MM.yyyy', { locale: ru });
};

/**
 * Prepares a date value for API submission.
 */
export const prepareDateForRequest = (dateValue: any, includeTime: boolean = true): string | undefined => {
    if (!dateValue) return undefined;
    if (dateValue instanceof Date) {
        return formatDateForApi(dateValue, includeTime);
    }
    return dateValue as string;
};

// ... existing color helpers ...

export const getContrastingTextColor = (hexcolor?: string): string => {
    if (!hexcolor || hexcolor.length < 7) return '#1E293B';
    const r = parseInt(hexcolor.slice(1, 3), 16);
    const g = parseInt(hexcolor.slice(3, 5), 16);
    const b = parseInt(hexcolor.slice(5, 7), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#1E293B' : '#FFFFFF';
};

export const getBadgeStyles = (color?: string): CSSProperties => {
    const defaultBg = '#E5E7EB';
    const defaultColor = '#374151';

    if (!color) {
        return { backgroundColor: defaultBg, color: defaultColor };
    }

    return {
        backgroundColor: `${color}26`,
        color: color,
    };
};

export const getSolidBadgeStyles = (color?: string): CSSProperties => {
    const defaultBg = '#E5E7EB';
    const defaultColor = '#374151';
    if (!color) {
        return { backgroundColor: defaultBg, color: defaultColor };
    }
    return {
        backgroundColor: color,
        color: getContrastingTextColor(color),
    }
}

export const getUserStatusClass = (status: SpecialistStatus): string => {
    switch (status) {
        case SpecialistStatus.Active: return 'bg-green-100 text-green-800';
        case SpecialistStatus.Blocked: return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

export const hexToHsl = (H: string): { h: number; s: number; l: number } | null => {
    if (!H) return null;
    let r: any = 0, g: any = 0, b: any = 0;
    if (H.length === 4) {
        r = "0x" + H[1] + H[1];
        g = "0x" + H[2] + H[2];
        b = "0x" + H[3] + H[3];
    } else if (H.length === 7) {
        r = "0x" + H[1] + H[2];
        g = "0x" + H[3] + H[4];
        b = "0x" + H[5] + H[6];
    } else {
        return null;
    }
    r /= 255; g /= 255; b /= 255;
    let cmin = Math.min(r, g, b),
        cmax = Math.max(r, g, b),
        delta = cmax - cmin,
        h = 0, s = 0, l = 0;

    if (delta === 0) h = 0;
    else if (cmax === r) h = ((g - b) / delta) % 6;
    else if (cmax === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;

    h = Math.round(h * 60);
    if (h < 0) h += 360;
    l = (cmax + cmin) / 2;
    s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
    s = +(s * 100).toFixed(1);
    l = +(l * 100).toFixed(1);

    return { h, s, l };
};

export const serializeFiltersToParams = (filters: Record<string, any>): URLSearchParams => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
        if (value === null || value === undefined || value === '' || value === 'Все') {
            return;
        }
        if (value instanceof Date) {
            if (isValid(value)) {
                params.set(key, format(value, 'yyyy-MM-dd'));
            }
        } else {
            params.set(key, String(value));
        }
    });
    return params;
};

export const deserializeParamsToFilters = (params: URLSearchParams, initialFilters: Record<string, any>): Record<string, any> => {
    const filters = { ...initialFilters };
    params.forEach((value, key) => {
        if (key in initialFilters) {
            const isDateField = key.endsWith('Date') || key.endsWith('DateFrom') || key.endsWith('DateTo') || key === 'date';

            if (isDateField) {
                const parsedDate = parseISO(value);
                if (isValid(parsedDate)) {
                    filters[key] = parsedDate;
                }
            } else {
                filters[key] = value;
            }
        }
    });
    return filters;
};

/**
 * Appends the JWT auth token as a query parameter to internal upload URLs,
 * so that <img> tags can load files from the protected /uploads/ route.
 * External URLs (e.g. https://...) are returned unchanged.
 */
export const getAuthUrl = (url?: string | null): string => {
    if (!url) return '';
    // Auth is handled via HttpOnly cookies; no token query param needed.
    return url;
};