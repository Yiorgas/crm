
import { describe, it, expect } from 'vitest';
import { getProjectedTasks } from '../../utils/maintenanceUtils';
import { MaintenanceTaskItem, MaintenanceStatus, RecurrenceType } from '../../types';

// Helper to create a mock task
const createMockTask = (id: string, date: string, type: RecurrenceType, interval = 1, endDate?: string): MaintenanceTaskItem => ({
    id,
    title: 'Test Task',
    scheduled_date: date,
    recurrence_type: type,
    recurrence_interval: interval,
    recurrence_end_date: endDate,
    status: MaintenanceStatus.Scheduled,
    equipment_id: 'eq1',
    equipment_name: 'Eq 1',
    equipment_inv_number: '123',
    specialist_id: 'spec1',
    specialist_name: 'Spec 1',
    category_id: 'cat1',
    category_name: 'Cat 1',
    category_color: '#000',
    status_color: '#000'
});

describe('maintenanceUtils', () => {
    describe('getProjectedTasks', () => {
        it('should return a single non-recurring task', () => {
            const task = createMockTask('1', '2025-05-10T10:00:00.000Z', RecurrenceType.None);
            const start = new Date('2025-05-01');
            const end = new Date('2025-05-31');
            
            const result = getProjectedTasks([task], start, end);
            
            expect(result).toHaveLength(1);
            expect(result[0].isVirtual).toBe(false);
            expect(result[0].date.toISOString()).toContain('2025-05-10');
        });

        it('should project daily recurring tasks', () => {
            const task = createMockTask('1', '2025-05-01T10:00:00.000Z', RecurrenceType.Daily);
            const start = new Date('2025-05-01');
            const end = new Date('2025-05-05'); // 5 days range
            
            const result = getProjectedTasks([task], start, end);
            
            // 1 original + 4 virtuals
            expect(result).toHaveLength(5);
            expect(result[0].isVirtual).toBe(false); // Original
            expect(result[1].isVirtual).toBe(true);  // Virtual
            expect(result[4].date.getDate()).toBe(5);
        });

        it('should respect recurrence interval', () => {
            const task = createMockTask('1', '2025-05-01T10:00:00.000Z', RecurrenceType.Daily, 2); // Every 2 days
            const start = new Date('2025-05-01');
            const end = new Date('2025-05-05');
            
            const result = getProjectedTasks([task], start, end);
            
            // Should be 1st, 3rd, 5th
            expect(result).toHaveLength(3);
            expect(result[0].date.getDate()).toBe(1);
            expect(result[1].date.getDate()).toBe(3);
            expect(result[2].date.getDate()).toBe(5);
        });

        it('should respect recurrence end date', () => {
            const task = createMockTask('1', '2025-05-01T10:00:00.000Z', RecurrenceType.Daily, 1, '2025-05-03T23:59:59.000Z');
            const start = new Date('2025-05-01');
            const end = new Date('2025-05-10'); // Range is longer than end date
            
            const result = getProjectedTasks([task], start, end);
            
            // Should stop after May 3rd
            expect(result).toHaveLength(3);
            expect(result[2].date.getDate()).toBe(3);
        });
    });
});
