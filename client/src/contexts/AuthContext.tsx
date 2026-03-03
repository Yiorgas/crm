
import * as React from 'react';
import { Specialist, SpecialistRole } from '../types';
import { hexToHsl } from '../utils/helpers';
import * as api from '../services/api';
import { apiFetch } from '../services/api/client';

/** Default page visibility rules for Guest role. `true` = visible. */
const defaultGuestVisibility: Record<string, boolean> = {
    '/': true, '/requests': false, '/equipment': false, '/consumables': false,
    '/reports': false, '/initiators': false, '/instructions': true, '/settings': false,
    '/architecture': true, '/database': true, '/database-data': true, '/profile': true,
    '/network-map': false,
};

type Theme = 'light' | 'dark';
type AccentColor = string; // Now accepts any hex color string

interface AuthContextType {
    isAuthenticated: boolean;
    specialist: Specialist | null;
    guestVisibilityConfig: Record<string, boolean>;
    theme: Theme;
    accentColor: AccentColor;
    compactMode: boolean; // NEW
    companyName: string;
    companyLogo: string | null;
    setTheme: (theme: Theme) => void;
    setAccentColor: (color: AccentColor) => void;
    setCompactMode: (enabled: boolean) => void; // NEW
    setBranding: (name: string, logo: string | null) => void;
    login: (specialist: Specialist) => void;
    logout: () => void;
    setGuestVisibilityConfig: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
    updateCurrentUser: (data: Partial<Specialist>) => Promise<void>;
}

// Export AuthContext to allow direct usage (e.g. in components rendered outside Provider like PDF generator)
export const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = React.useState<boolean>(false);
    const [specialist, setSpecialist] = React.useState<Specialist | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const [theme, setThemeState] = React.useState<Theme>('light');
    const [accentColor, setAccentColorState] = React.useState<AccentColor>('#0891B2'); // Default Teal Hex
    const [compactMode, setCompactModeState] = React.useState<boolean>(() => localStorage.getItem('compactMode') === 'true');

    // Branding State
    const [companyName, setCompanyNameState] = React.useState<string>('Volmax Group');
    const [companyLogo, setCompanyLogoState] = React.useState<string | null>(null);

    const [guestVisibilityConfig, setGuestVisibilityConfig] = React.useState<Record<string, boolean>>(defaultGuestVisibility);

    // Theme, Accent Color, Compact Mode initialization effect
    React.useEffect(() => {
        const root = window.document.documentElement;

        // Theme
        const initialTheme = (localStorage.getItem('theme') as Theme) || 'light';
        setThemeState(initialTheme);
        if (initialTheme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }

        // Accent Color - styles are pre-applied by inline script, this just syncs React state
        const initialAccent = localStorage.getItem('accentColor') || '#0891B2'; // Default Teal Hex
        setAccentColorState(initialAccent);

        // Compact Mode
        const initialCompact = localStorage.getItem('compactMode') === 'true';
        setCompactModeState(initialCompact);

        // Fetch System Settings (Branding & Guest Visibility)
        const fetchSettings = async () => {
            try {
                const settings = await api.getPublicSettings();
                if (settings.guestVisibility) {
                    setGuestVisibilityConfig(settings.guestVisibility);
                }
                if (settings.companyName) {
                    setCompanyNameState(settings.companyName);
                }
                if (settings.companyLogo) {
                    setCompanyLogoState(settings.companyLogo);
                }
            } catch (e) {
                console.error("Failed to load global settings", e);
            }
        };
        fetchSettings();

    }, []);

    const setTheme = React.useCallback((newTheme: Theme) => {
        const root = window.document.documentElement;
        root.classList.remove(theme);
        root.classList.add(newTheme);
        localStorage.setItem('theme', newTheme);
        setThemeState(newTheme);
    }, [theme]);

    const setAccentColor = React.useCallback((newColor: AccentColor) => {
        const hsl = hexToHsl(newColor);
        if (hsl) {
            const root = document.documentElement;
            const mainHslStr = `${hsl.h} ${hsl.s}% ${hsl.l}%`;
            const hoverHslStr = `${hsl.h} ${hsl.s}% ${Math.max(0, hsl.l - 5)}%`; // Darken by 5%

            root.style.setProperty('--color-accent', mainHslStr);
            root.style.setProperty('--color-accent-hover', hoverHslStr);

            localStorage.setItem('accentColor', newColor);
            localStorage.setItem('accentColorHslMain', mainHslStr);
            localStorage.setItem('accentColorHslHover', hoverHslStr);

            setAccentColorState(newColor);
        }
    }, []);

    const setCompactMode = React.useCallback((enabled: boolean) => {
        setCompactModeState(enabled);
        localStorage.setItem('compactMode', String(enabled));
    }, []);

    const setBranding = React.useCallback((name: string, logo: string | null) => {
        setCompanyNameState(name);
        setCompanyLogoState(logo);
    }, []);

    React.useEffect(() => {
        try {
            const storedAuth = localStorage.getItem('isAuthenticated') === 'true';
            const storedSpecialist = localStorage.getItem('specialist');
            if (storedAuth && storedSpecialist) {
                setIsAuthenticated(true);
                setSpecialist(JSON.parse(storedSpecialist));
            }
        } catch (error) {
            console.error("Failed to parse auth data from localStorage", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    React.useEffect(() => {
        try {
            localStorage.setItem('compactMode', String(compactMode));
        } catch (error) {
            console.error("Failed to save compact mode", error);
        }
    }, [compactMode]);


    const login = React.useCallback((loggedInSpecialist: Specialist) => {
        setIsAuthenticated(true);
        setSpecialist(loggedInSpecialist);
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('specialist', JSON.stringify(loggedInSpecialist));
    }, []);

    const logout = React.useCallback(async () => {
        try {
            await apiFetch('/auth/logout', { method: 'POST' });
        } catch (e) {
            console.error('Logout failed', e);
        }
        setIsAuthenticated(false);
        setSpecialist(null);
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('specialist');
        // localStorage.removeItem('authToken'); // Handled by cookie
    }, []);

    const updateCurrentUser = React.useCallback(async (data: Partial<Specialist>) => {
        if (!specialist) return;
        try {
            const updated = await api.updateSpecialist({ id: specialist.id, ...data });
            setSpecialist(updated);
            localStorage.setItem('specialist', JSON.stringify(updated));
        } catch (e) {
            console.error("Failed to update user", e);
            throw e;
        }
    }, [specialist]);

    const value = React.useMemo(() => ({
        isAuthenticated,
        specialist,
        guestVisibilityConfig,
        theme,
        accentColor,
        compactMode,
        companyName,
        companyLogo,
        setTheme,
        setAccentColor,
        setCompactMode,
        setBranding,
        login,
        logout,
        setGuestVisibilityConfig,
        updateCurrentUser
    }), [
        isAuthenticated, specialist, guestVisibilityConfig, theme, accentColor,
        compactMode, companyName, companyLogo, setTheme, setAccentColor,
        setCompactMode, setBranding, login, logout, updateCurrentUser
    ]);

    // Render a loading state or null while checking localStorage
    if (isLoading) {
        return null; // Or a loading spinner
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
