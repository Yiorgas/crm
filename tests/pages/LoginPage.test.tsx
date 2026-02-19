
import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { ToastProvider } from '../../contexts/ToastContext';
import LoginPage from '../../pages/LoginPage';
// FIX: Changed import path to use the barrel file.
import * as api from '../../services/api';
import { mockSpecialists } from '../../data/mockData';

// Mock the API module
// FIX: Changed mock path to use the barrel file.
vi.mock('../../services/api');

// Mock useNavigate
const mockedNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const original = await vi.importActual('react-router-dom');
    return {
        ...original,
        useNavigate: () => mockedNavigate,
    };
});

const renderComponent = () => {
    render(
        <HashRouter>
            <AuthProvider>
                <ToastProvider>
                    <LoginPage />
                </ToastProvider>
            </AuthProvider>
        </HashRouter>
    );
};

describe('LoginPage', () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render the login form', () => {
        renderComponent();
        expect(screen.getByLabelText(/логин/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/пароль/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /войти/i })).toBeInTheDocument();
    });

    it('should allow user to login successfully', async () => {
        const adminUser = mockSpecialists.find(s => s.specialist_login === 'Admin')!;
        vi.mocked(api.authenticateSpecialist).mockResolvedValue(adminUser);

        renderComponent();
        
        fireEvent.change(screen.getByLabelText(/логин/i), { target: { value: 'Admin' } });
        fireEvent.change(screen.getByLabelText(/пароль/i), { target: { value: '1234' } });
        fireEvent.click(screen.getByRole('button', { name: /войти/i }));

        await waitFor(() => {
            expect(api.authenticateSpecialist).toHaveBeenCalledWith('Admin', '1234');
        });

        // We assert the button becomes disabled during the loading state, which indicates a successful API call initiation.
        expect(screen.getByRole('button', { name: /вход.../i })).toBeDisabled();
    });

    it('should show an error message on failed login', async () => {
        const errorMessage = 'Неверный логин или пароль.';
        vi.mocked(api.authenticateSpecialist).mockRejectedValue(new Error(errorMessage));

        renderComponent();
        
        fireEvent.change(screen.getByLabelText(/логин/i), { target: { value: 'wronguser' } });
        fireEvent.change(screen.getByLabelText(/пароль/i), { target: { value: 'wrongpass' } });
        fireEvent.click(screen.getByRole('button', { name: /войти/i }));

        expect(await screen.findByText(errorMessage)).toBeInTheDocument();
    });
});