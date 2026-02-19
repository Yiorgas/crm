import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { ToastProvider } from '../../contexts/ToastContext';
import ProfilePage from '../../pages/ProfilePage';
import { mockSpecialists } from '../../data/mockData';

// AuthContext provider mock
const mockAuthContext: any = {
    isAuthenticated: true,
    specialist: mockSpecialists.find(s => s.specialist_login === 'Spec')!,
    guestVisibilityConfig: {},
    theme: 'light',
    accentColor: '#0891B2',
    setTheme: vi.fn(),
    setAccentColor: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    setGuestVisibilityConfig: vi.fn(),
};

const renderComponent = (authContextValue = mockAuthContext) => {
    return render(
        <HashRouter>
            <AuthContext.Provider value={authContextValue}>
                <ToastProvider>
                    <ProfilePage />
                </ToastProvider>
            </AuthContext.Provider>
        </HashRouter>
    );
};

describe('ProfilePage', () => {

    it('should render specialist information correctly', () => {
        renderComponent();
        
        expect(screen.getByText(mockAuthContext.specialist.specialist_name)).toBeInTheDocument();
        expect(screen.getByText(mockAuthContext.specialist.specialist_email)).toBeInTheDocument();
        expect(screen.getByText(mockAuthContext.specialist.specialist_login)).toBeInTheDocument();
        expect(screen.getByText(mockAuthContext.specialist.specialist_role)).toBeInTheDocument();
    });

    it('should handle missing specialist data gracefully', () => {
        const contextWithoutSpecialist = { ...mockAuthContext, specialist: null };
        renderComponent(contextWithoutSpecialist);

        expect(screen.getByText('Профиль пользователя')).toBeInTheDocument();
        // Check for fallback values
        expect(screen.getByText('Имя Фамилия')).toBeInTheDocument();
    });

    it('should switch to edit mode when "Редактировать профиль" is clicked', async () => {
        renderComponent();

        const editButton = screen.getByRole('button', { name: /редактировать профиль/i });
        fireEvent.click(editButton);

        await waitFor(() => {
            expect(screen.getByLabelText(/имя/i)).toBeInstanceOf(HTMLInputElement);
            expect(screen.getByLabelText(/фамилия/i)).toBeInstanceOf(HTMLInputElement);
        });

        expect(screen.getByRole('button', { name: /сохранить/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /отмена/i })).toBeInTheDocument();
    });

    it('should allow editing user data and then saving', async () => {
        renderComponent();

        // Enter edit mode
        fireEvent.click(screen.getByRole('button', { name: /редактировать профиль/i }));
        
        const firstNameInput = await screen.findByLabelText(/имя/i);
        fireEvent.change(firstNameInput, { target: { value: 'НовоеИмя' } });

        expect(firstNameInput).toHaveValue('НовоеИмя');

        // Click save
        fireEvent.click(screen.getByRole('button', { name: /сохранить/i }));
        
        // Wait for it to switch back to view mode
        await waitFor(() => {
            expect(screen.queryByLabelText(/имя/i)).not.toBeInTheDocument();
        });
        
        // Check if the new value is displayed
        expect(screen.getByText('НовоеИмя')).toBeInTheDocument();
    });

    it('should open the change password modal', async () => {
        renderComponent();
        
        const changePasswordButton = screen.getByRole('button', { name: /изменить пароль/i });
        fireEvent.click(changePasswordButton);
        
        // Wait for the modal to appear. The modal is in a portal.
        expect(await screen.findByRole('dialog', { name: /изменение пароля/i })).toBeInTheDocument();
        expect(screen.getByLabelText(/текущий пароль/i)).toBeInTheDocument();
    });
});
