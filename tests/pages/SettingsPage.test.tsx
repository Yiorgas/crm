

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { ToastProvider } from '../../contexts/ToastContext';
import SettingsPage from '../../pages/SettingsPage';
// FIX: Changed import path to use the barrel file.
import * as api from '../../services/api';
import { mockSpecialists } from '../../data/mockData';

// Mock the API module
// FIX: Changed mock path to use the barrel file.
vi.mock('../../services/api');

const renderComponent = () => {
    render(
        <HashRouter>
            <AuthProvider>
                <ToastProvider>
                    <SettingsPage />
                </ToastProvider>
            </AuthProvider>
        </HashRouter>
    );
};

describe('SettingsPage', () => {

    beforeEach(() => {
        vi.clearAllMocks();
        // Mock API calls that happen on load
        vi.mocked(api.getSpecialists).mockResolvedValue(mockSpecialists.slice(0, 2));
        vi.mocked(api.getDirectories).mockResolvedValue({
            requestCategories: [{ id: '1', name: 'Кат1', color: '#fff' }],
            requestStatuses: [], requestPriorities: [], equipmentTypes: [],
            equipmentStatuses: [], locations: [], consumableTypes: [],
            consumableStatuses: [], instructionCategories: [], instructionStatuses: []
        });
    });

    it('should render the settings page with "Specialists" tab active by default', async () => {
        renderComponent();
        
        expect(screen.getByText('Настройки системы')).toBeInTheDocument();
        
        // Wait for specialists to be fetched and rendered
        expect(await screen.findByText(mockSpecialists[0].specialist_name)).toBeInTheDocument();
        expect(screen.getByText(mockSpecialists[1].specialist_name)).toBeInTheDocument();

        // Check that the specialists tab button has active styles
        const specialistsTab = screen.getByRole('button', { name: 'Специалисты' });
        expect(specialistsTab).toHaveClass('border-teal-custom');
    });

    it('should switch to the "Directories" tab and render its content', async () => {
        renderComponent();
        
        // Wait for initial content to load
        expect(await screen.findByText(mockSpecialists[0].specialist_name)).toBeInTheDocument();

        // Find and click the "Справочники" tab
        const directoriesTab = screen.getByRole('button', { name: 'Справочники' });
        fireEvent.click(directoriesTab);

        // Wait for the UI to update
        await waitFor(() => {
            // Check for content specific to the Directories tab
            expect(screen.getByText('Заявки: Категории')).toBeInTheDocument();
            expect(screen.getByText('Кат1')).toBeInTheDocument(); // The mock directory item
        });
        
        // Ensure old content is gone
        expect(screen.queryByText(mockSpecialists[0].specialist_name)).not.toBeInTheDocument();
    });

    it('should display other placeholder tabs', async () => {
        renderComponent();
        
        const integrationsTab = screen.getByRole('button', { name: 'Интеграции' });
        fireEvent.click(integrationsTab);

        expect(await screen.findByText(/Раздел для настройки интеграций/)).toBeInTheDocument();
    });
});
