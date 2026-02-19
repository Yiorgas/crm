import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { ToastProvider } from '../../contexts/ToastContext';
import RequestsPage from '../../pages/RequestsPage';
import * as api from '../../services/api';
import { DetailedRequestItem, RequestStatus, RequestPriority } from '../../types';

// Mock the API module
vi.mock('../../services/api');

const mockRequests: DetailedRequestItem[] = [
    { 
        id: 'req_1', 
        request_number: '2025-001', 
        request_theme: 'Test Request', 
        initiator_id: 'init_1',
        initiator_name: 'John Doe',
        specialist_id: 'spec_1',
        specialist_name: 'Admin',
        category_id: 'cat_1',
        category_name: 'Hardware',
        priority_id: 'prio_1',
        priority_name: RequestPriority.Medium,
        priority_color: '#fff',
        status_id: 'stat_1',
        status_name: RequestStatus.Open,
        status_color: '#fff',
        category_color: '#fff',
        request_created_at: '2025-05-20T10:00:00Z',
        request_closed_at: undefined
    }
];

const renderComponent = () => {
    render(
        <HashRouter>
            <AuthProvider>
                <ToastProvider>
                    <RequestsPage />
                </ToastProvider>
            </AuthProvider>
        </HashRouter>
    );
};

describe('RequestsPage Archive Functionality', () => {

    beforeEach(() => {
        vi.clearAllMocks();
        // Setup API mocks
        vi.mocked(api.getRequests).mockResolvedValue({ data: mockRequests, totalCount: 1 });
        vi.mocked(api.archiveRequests).mockResolvedValue({ success: true, count: 1 });
        vi.mocked(api.getDirectories).mockResolvedValue({
            requestCategories: [], requestStatuses: [], requestPriorities: [], equipmentTypes: [],
            equipmentStatuses: [], locations: [], consumableTypes: [], consumableStatuses: [],
            instructionCategories: [], instructionStatuses: []
        });
        vi.mocked(api.getSpecialists).mockResolvedValue([]);
        vi.mocked(api.getInitiators).mockResolvedValue({ data: [], totalCount: 0 });
        vi.mocked(api.getAllConsumablesDictionary).mockResolvedValue([]);
    });

    it('should select a row and trigger archive action via modal', async () => {
        renderComponent();

        // 1. Wait for data to load
        expect(await screen.findByText('2025-001')).toBeInTheDocument();

        // 2. Find and click checkbox
        // The checkbox is in the first column
        const checkbox = screen.getAllByRole('checkbox')[1] as HTMLInputElement; // [0] is select all, [1] is row
        fireEvent.click(checkbox);

        // 3. Verify checkbox state
        expect(checkbox.checked).toBe(true);

        // 4. Find Archive button
        const archiveButton = screen.getByRole('button', { name: /Архивировать/i });
        expect(archiveButton).not.toBeDisabled();

        // 5. Click Archive button to open modal
        fireEvent.click(archiveButton);

        // 6. Verify modal appears
        // Look for the modal title text
        expect(await screen.findByText(/Архивация записей/i)).toBeInTheDocument();
        expect(screen.getByText(/Вы уверены, что хотите архивировать выбранные элементы/i)).toBeInTheDocument();

        // 7. Click confirm button in the modal
        // The modal confirm button usually has specific text or role
        const confirmButton = screen.getByRole('button', { name: 'Архивировать' }); // The label passed to ConfirmModal
        fireEvent.click(confirmButton);
        
        // 8. Verify API call
        await waitFor(() => {
            expect(api.archiveRequests).toHaveBeenCalledWith(['req_1']);
        });
    });
});