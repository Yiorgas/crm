import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../../components/ResourcePageLayout';
import { SpecialistRole } from '../../types';
import StyledInput from '../../components/forms/StyledInput';

// 1. Mock Data and Types
interface MockItem {
  id: string;
  name: string;
  category: string;
}

const mockData: MockItem[] = [
  { id: '1', name: 'Первый Элемент', category: 'A' },
  { id: '2', name: 'Второй Элемент', category: 'B' },
  { id: '3', name: 'Третий Элемент', category: 'A' },
];

// 2. Test Component Setup
describe('ResourcePageLayout', () => {

  // A reusable setup function to render the component with necessary props
  const setup = () => {
    const ref = React.createRef<ResourcePageLayoutRef>();
    const mockFetch = vi.fn().mockImplementation((page: number, pageSize: number, filters: Record<string, any>) => {
        const filteredData = mockData.filter(item => 
            item.name.toLowerCase().includes(filters.name.toLowerCase())
        );
        return Promise.resolve({ data: filteredData, totalCount: filteredData.length });
    });
    
    render(
      <ResourcePageLayout<MockItem>
        ref={ref}
        title="Тестовая страница"
        subtitle="Описание тестовой страницы"
        fetchDataFunction={mockFetch}
        columns={[
          { key: 'name', header: 'Name', render: (item) => <span>{item.name}</span> },
          { key: 'category', header: 'Category', render: (item) => <span>{item.category}</span> },
        ]}
        userRole={SpecialistRole.Administrator}
        itemActions={{
          view: vi.fn(),
          edit: vi.fn(),
          archive: vi.fn(),
          restore: vi.fn(),
        }}
        initialFilters={{ name: '' }}
        renderActionButtons={() => <button>Действие</button>}
        renderFilters={({ filters, handleFilterChange }) => (
          <td colSpan={2}>
            <StyledInput
              type="text"
              name="name"
              placeholder="Фильтр по имени..."
              value={filters.name}
              onChange={handleFilterChange}
            />
          </td>
        )}
      />
    );
    return { mockFetch };
  };

  it('should render initial data after loading', async () => {
    setup();
    expect(await screen.findByText('Первый Элемент')).toBeInTheDocument();
    expect(screen.getByText('Второй Элемент')).toBeInTheDocument();
    expect(screen.getByText('Третий Элемент')).toBeInTheDocument();
  });

  it('should filter data based on text input', async () => {
    setup();
    expect(await screen.findByText('Первый Элемент')).toBeInTheDocument();

    const filterInput = screen.getByPlaceholderText('Фильтр по имени...');
    fireEvent.change(filterInput, { target: { value: 'Второй' } });

    await waitFor(() => {
      expect(screen.getByText('Второй Элемент')).toBeInTheDocument();
      expect(screen.queryByText('Первый Элемент')).not.toBeInTheDocument();
      expect(screen.queryByText('Третий Элемент')).not.toBeInTheDocument();
    });

    fireEvent.change(filterInput, { target: { value: '' } });
    
    await waitFor(() => {
        expect(screen.getByText('Первый Элемент')).toBeInTheDocument();
        expect(screen.getByText('Второй Элемент')).toBeInTheDocument();
        expect(screen.getByText('Третий Элемент')).toBeInTheDocument();
    });
  });

  it('should handle row selection', async () => {
    setup();
    const rows = await screen.findAllByRole('row');
    // rows[0] is the header, rows[1] is filters, so data starts from index 2
    
    const checkboxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
    const selectAllCheckbox = checkboxes[0];
    const firstRowCheckbox = checkboxes[1];
    
    // Check first row
    fireEvent.click(firstRowCheckbox);
    expect(firstRowCheckbox.checked).toBe(true);

    // Uncheck first row
    fireEvent.click(firstRowCheckbox);
    expect(firstRowCheckbox.checked).toBe(false);
    
    // Check all rows
    fireEvent.click(selectAllCheckbox);
    checkboxes.forEach(cb => expect(cb.checked).toBe(true));

    // Uncheck all rows
    fireEvent.click(selectAllCheckbox);
    checkboxes.forEach(cb => expect(cb.checked).toBe(false));
  });

});