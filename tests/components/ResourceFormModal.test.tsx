import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider } from '../../contexts/ToastContext';
import ResourceFormModal from '../../components/ResourceFormModal';
import { SpecialistRole } from '../../types';

// Mock types and data
interface MockItem {
  id: string;
  name: string;
  description: string;
}

const mockItem: MockItem = {
  id: 'item1',
  name: 'Тестовый элемент',
  description: 'Описание тестового элемента',
};

// Mock render function for the form
const renderDetailsForm = vi.fn(({ formData, handleChange, isViewMode }) => (
    isViewMode ? (
        <div>{formData.name}</div>
    ) : (
        <input 
            name="name" 
            value={formData.name || ''} 
            onChange={handleChange} 
            aria-label="Name Input"
        />
    )
));

const renderTabContent = vi.fn((tabId) => {
    if (tabId === 'history') {
        return <div>История изменений</div>;
    }
    return null;
});


describe('ResourceFormModal', () => {

    const onSaveMock = vi.fn(() => Promise.resolve());
    const onCloseMock = vi.fn();
    const onSaveSuccessMock = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders correctly in "new" mode', () => {
        render(
            <ToastProvider>
                <ResourceFormModal<MockItem>
                    isOpen={true}
                    initialMode="new"
                    itemData={null}
                    newItemData={{ name: 'Новый элемент' }}
                    titleConfig={{ new: 'Создание элемента', edit: 'Редактирование' }}
                    userRole={SpecialistRole.Administrator}
                    onClose={onCloseMock}
                    onSave={onSaveMock}
                    onSaveSuccess={onSaveSuccessMock}
                    renderDetailsForm={renderDetailsForm}
                />
            </ToastProvider>
        );

        expect(screen.getByText('Создание элемента')).toBeInTheDocument();
        expect(screen.getByLabelText('Name Input')).toHaveValue('Новый элемент');
        expect(screen.getByRole('button', { name: /сохранить/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /отмена/i })).toBeInTheDocument();
    });

    it('renders correctly in "view" mode', () => {
        render(
            <ToastProvider>
                <ResourceFormModal<MockItem>
                    isOpen={true}
                    initialMode="view"
                    itemData={mockItem}
                    titleConfig={{ view: 'Просмотр элемента', edit: 'Редактирование', new: '' }}
                    userRole={SpecialistRole.Administrator}
                    onClose={onCloseMock}
                    onSave={onSaveMock}
                    onSaveSuccess={onSaveSuccessMock}
                    renderDetailsForm={renderDetailsForm}
                />
            </ToastProvider>
        );

        expect(screen.getByText('Просмотр элемента')).toBeInTheDocument();
        expect(screen.getByText(mockItem.name)).toBeInTheDocument(); // Rendered by the mock view form
        expect(screen.queryByLabelText('Name Input')).not.toBeInTheDocument(); // Should not have input
        expect(screen.getByRole('button', { name: /изменить/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /закрыть/i })).toBeInTheDocument();
    });

    it('switches from "view" to "edit" mode', async () => {
        render(
             <ToastProvider>
                <ResourceFormModal<MockItem>
                    isOpen={true}
                    initialMode="view"
                    itemData={mockItem}
                    titleConfig={{ view: 'Просмотр', edit: 'Редактирование', new: '' }}
                    userRole={SpecialistRole.Administrator}
                    onClose={onCloseMock}
                    onSave={onSaveMock}
                    onSaveSuccess={onSaveSuccessMock}
                    renderDetailsForm={renderDetailsForm}
                />
            </ToastProvider>
        );

        fireEvent.click(screen.getByRole('button', { name: /изменить/i }));

        await waitFor(() => {
            expect(screen.getByText('Редактирование')).toBeInTheDocument();
            expect(screen.getByLabelText('Name Input')).toHaveValue(mockItem.name);
        });
    });

    it('calls onSave with correct data when form is submitted', async () => {
        render(
             <ToastProvider>
                <ResourceFormModal<MockItem>
                    isOpen={true}
                    initialMode="edit"
                    itemData={mockItem}
                    titleConfig={{ edit: 'Редактирование', new: '' }}
                    userRole={SpecialistRole.Administrator}
                    onClose={onCloseMock}
                    onSave={onSaveMock}
                    onSaveSuccess={onSaveSuccessMock}
                    renderDetailsForm={renderDetailsForm}
                />
            </ToastProvider>
        );

        const input = screen.getByLabelText('Name Input');
        fireEvent.change(input, { target: { value: 'Обновленное имя' } });

        fireEvent.click(screen.getByRole('button', { name: /сохранить/i }));

        await waitFor(() => {
            expect(onSaveMock).toHaveBeenCalledWith(
                expect.objectContaining({ name: 'Обновленное имя' }), // formData
                mockItem, // oldData
                [] // consumables
            );
        });
    });

    it('switches between tabs', () => {
        render(
            <ToastProvider>
                <ResourceFormModal<MockItem>
                    isOpen={true}
                    initialMode="view"
                    itemData={mockItem}
                    titleConfig={{ view: 'Просмотр', edit: '', new: '' }}
                    userRole={SpecialistRole.Administrator}
                    onClose={onCloseMock}
                    onSave={onSaveMock}
                    onSaveSuccess={onSaveSuccessMock}
                    tabs={['details', 'history']}
                    renderDetailsForm={renderDetailsForm}
                    renderTabContent={renderTabContent}
                />
            </ToastProvider>
        );
        
        expect(screen.getByText(mockItem.name)).toBeInTheDocument();
        expect(screen.queryByText('История изменений')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /история/i }));

        expect(screen.getByText('История изменений')).toBeInTheDocument();
        expect(screen.queryByText(mockItem.name)).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /детали/i }));
        
        expect(screen.getByText(mockItem.name)).toBeInTheDocument();
    });
});