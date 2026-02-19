
import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { ToastProvider } from '../../contexts/ToastContext';
import DashboardPage from '../../pages/DashboardPage';
// FIX: Changed import path to use the barrel file.
import * as api from '../../services/api';
import { StatItem } from '../../types';

// Mock the API module
// FIX: Changed mock path to use the barrel file.
vi.mock('../../services/api');

const mockStats: StatItem[] = [
    { id: 'total', title: 'Всего заявок', count: 120, icon: 'FolderOpenIcon', color: 'bg-blue-500' },
    { id: 'open', title: 'Открытых', count: 15, icon: 'ClipboardListIcon', color: 'bg-yellow-500' },
];

const mockChartData = [{ name: 'Май 2025', value: 50 }];
const mockSummaryData = [{ name: 'В работе', value: 15 }];

const renderComponent = () => {
    render(
        <HashRouter>
            <AuthProvider>
                <ToastProvider>
                    <DashboardPage />
                </ToastProvider>
            </AuthProvider>
        </HashRouter>
    );
};

describe('DashboardPage', () => {

    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(api.getRequestStats).mockResolvedValue(mockStats);
        vi.mocked(api.getRequestsChartData).mockResolvedValue(mockChartData);
        vi.mocked(api.getRequestSummary).mockResolvedValue(mockSummaryData);
        vi.mocked(api.getEquipmentSummary).mockResolvedValue(mockSummaryData);
        vi.mocked(api.getConsumablesSummary).mockResolvedValue(mockSummaryData);
        // Mock getDirectories used by child components
        vi.mocked(api.getDirectories).mockResolvedValue({
            requestCategories: [], requestStatuses: [], requestPriorities: [], equipmentTypes: [],
            equipmentStatuses: [], locations: [], consumableTypes: [], consumableStatuses: [],
            instructionCategories: [], instructionStatuses: []
        });
        // Mock getSpecialists used by child components
        vi.mocked(api.getSpecialists).mockResolvedValue([]);
    });

    it('should render the dashboard title', () => {
        renderComponent();
        expect(screen.getByText('Статистика заявок')).toBeInTheDocument();
    });

    it('should fetch and display stats cards', async () => {
        renderComponent();

        await waitFor(() => {
            expect(api.getRequestStats).toHaveBeenCalled();
        });

        expect(await screen.findByText('Всего заявок')).toBeInTheDocument();
        expect(screen.getByText('120')).toBeInTheDocument();
        expect(screen.getByText('Открытых')).toBeInTheDocument();
        expect(screen.getByText('15')).toBeInTheDocument();
    });

    it('should render summary cards after data is fetched', async () => {
        renderComponent();

        // FIX: The original assertion was incorrect. Checking for each specific title is more robust.
        expect(await screen.findByText('Заявки')).toBeInTheDocument();
        expect(screen.getByText('Оборудование')).toBeInTheDocument();
        expect(screen.getByText('Расходники')).toBeInTheDocument();
        
        await waitFor(() => {
            expect(api.getRequestSummary).toHaveBeenCalled();
            expect(api.getEquipmentSummary).toHaveBeenCalled();
            expect(api.getConsumablesSummary).toHaveBeenCalled();
        });
    });
});