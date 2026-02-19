
import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from '../../contexts/AuthContext';
import SummaryPieChartCard from '../../components/SummaryPieChartCard';
import { ChartDataItem } from '../../types';

// Mock child components and context
vi.mock('../../contexts/AuthContext', async () => {
    const actual = await vi.importActual('../../contexts/AuthContext');
    return {
        ...actual,
        useAuth: () => ({ theme: 'light' }),
    };
});

// Mock API functions
const mockFetchData = vi.fn();

const mockGroupOptions = [
    { key: 'status', label: 'Статус' },
    { key: 'category', label: 'Категория' },
];

const mockColorMap: Record<string, string> = {
    'Open': '#3B82F6',
    'Closed': '#10B981'
};

const mockChartData: ChartDataItem[] = [
    { name: 'Open', value: 10 },
    { name: 'Closed', value: 20 },
];

const renderComponent = (
    fetchData: () => Promise<ChartDataItem[]> = () => Promise.resolve(mockChartData)
) => {
    mockFetchData.mockImplementation(fetchData);

    render(
        <AuthProvider>
            <SummaryPieChartCard
                title="Тестовый чарт"
                groupOptions={mockGroupOptions}
                initialGroupBy="status"
                fetchDataFunction={mockFetchData}
                colorMap={mockColorMap}
                startDate={null}
                endDate={null}
            />
        </AuthProvider>
    );
};

describe('SummaryPieChartCard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should show loading state initially', () => {
        renderComponent();
        expect(screen.getByText(/загрузка.../i)).toBeInTheDocument();
    });

    it('should fetch data and render the chart legend', async () => {
        renderComponent();
        
        // Wait for loading to finish
        expect(await screen.findByText('Open')).toBeInTheDocument();
        expect(screen.getByText('Closed')).toBeInTheDocument();
        
        expect(mockFetchData).toHaveBeenCalledWith('status', null, null);
    });

    it('should handle empty data state', async () => {
        renderComponent(() => Promise.resolve([])); // Mock API to return empty array

        // Wait for loading to finish and check for the message
        expect(await screen.findByText(/нет данных для отображения/i)).toBeInTheDocument();
    });

    it('should re-fetch data when group option is changed', async () => {
        renderComponent();
        
        // Initial fetch
        expect(await screen.findByText('Open')).toBeInTheDocument();
        expect(mockFetchData).toHaveBeenCalledWith('status', null, null);
        
        // Change group
        const categoryButton = screen.getByRole('button', { name: /категория/i });
        fireEvent.click(categoryButton);
        
        // Wait for the re-fetch
        await waitFor(() => {
            expect(mockFetchData).toHaveBeenCalledWith('category', null, null);
        });
        expect(mockFetchData).toHaveBeenCalledTimes(2);
    });
});