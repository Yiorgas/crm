import { describe, it, expect } from 'vitest';
import { getProjectedTasks, CalendarTask } from '../../src/utils/maintenanceUtils';
import { MaintenanceTaskItem, MaintenanceStatus, RecurrenceType } from '../../src/types';

// ─── Helpers ────────────────────────────────────────────────

/** Build a minimal valid MaintenanceTaskItem with sensible defaults. */
const makeTask = (overrides: Partial<MaintenanceTaskItem> = {}): MaintenanceTaskItem => ({
    id: 'task-1',
    title: 'Замена фильтров',
    equipment_id: 'eq-1',
    specialist_id: 'spec-1',
    category_id: 'cat-1',
    scheduled_date: '2025-03-01T00:00:00.000Z',
    status: MaintenanceStatus.Scheduled,
    equipment_name: 'Кондиционер',
    equipment_inv_number: 'INV-001',
    specialist_name: 'Иванов',
    status_color: '#4caf50',
    category_name: 'ТО',
    category_color: '#2196f3',
    ...overrides,
});

/** Convenience: create a Date at midnight UTC. */
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));

// ─── Tests ──────────────────────────────────────────────────

describe('getProjectedTasks', () => {
    // ══════════════════════════════════════════════════════════
    //  1. Базовые случаи (edge cases)
    // ══════════════════════════════════════════════════════════

    describe('Basic / Edge cases', () => {
        it('returns empty array for empty input', () => {
            const result = getProjectedTasks([], utc(2025, 1, 1), utc(2025, 12, 31));
            expect(result).toEqual([]);
        });

        it('includes a non-recurring task that falls within range', () => {
            const task = makeTask({ scheduled_date: '2025-03-15T00:00:00.000Z' });
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            expect(result).toHaveLength(1);
            expect(result[0].isVirtual).toBe(false);
            expect(result[0].task.id).toBe('task-1');
        });

        it('excludes a non-recurring task outside the range', () => {
            const task = makeTask({ scheduled_date: '2025-01-10T00:00:00.000Z' });
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            expect(result).toHaveLength(0);
        });

        it('includes task exactly on rangeStart boundary', () => {
            const task = makeTask({ scheduled_date: '2025-03-01T00:00:00.000Z' });
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            expect(result).toHaveLength(1);
        });

        it('includes task exactly on rangeEnd boundary', () => {
            const task = makeTask({ scheduled_date: '2025-03-31T00:00:00.000Z' });
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            expect(result).toHaveLength(1);
        });

        it('handles task with RecurrenceType.None as non-recurring', () => {
            const task = makeTask({
                recurrence_type: RecurrenceType.None,
                scheduled_date: '2025-03-15T00:00:00.000Z',
            });
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            // Only the real task, no virtual projections
            expect(result).toHaveLength(1);
            expect(result[0].isVirtual).toBe(false);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  2. Daily recurrence
    // ══════════════════════════════════════════════════════════

    describe('Daily recurrence', () => {
        it('generates daily virtual tasks within range', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
            });
            // Range: March 1-5 (5 days). Master task on Mar 1 (real), virtuals on Mar 2,3,4,5
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 5));

            const real = result.filter(r => !r.isVirtual);
            const virtual = result.filter(r => r.isVirtual);

            expect(real).toHaveLength(1); // The master task itself
            expect(virtual).toHaveLength(4); // Mar 2, 3, 4, 5
        });

        it('respects recurrence_interval > 1 for daily', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 3, // every 3 days
            });
            // Range: March 1-10
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 10));

            const virtual = result.filter(r => r.isVirtual);
            // Mar 1 (real), then virtuals: Mar 4, Mar 7, Mar 10
            expect(virtual).toHaveLength(3);
        });

        it('assigns unique IDs to virtual tasks', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
            });
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 3));
            const virtual = result.filter(r => r.isVirtual);

            const ids = virtual.map(v => v.task.id);
            const uniqueIds = new Set(ids);
            expect(uniqueIds.size).toBe(ids.length);
            ids.forEach(id => expect(id).toMatch(/^virtual_task-1_/));
        });

        it('virtual tasks always have status Scheduled', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
                status: MaintenanceStatus.Completed, // Master is completed
            });
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 3));
            const virtual = result.filter(r => r.isVirtual);

            virtual.forEach(v => {
                expect(v.task.status).toBe(MaintenanceStatus.Scheduled);
            });
        });
    });

    // ══════════════════════════════════════════════════════════
    //  3. Weekly recurrence
    // ══════════════════════════════════════════════════════════

    describe('Weekly recurrence', () => {
        it('generates weekly virtual tasks', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Weekly,
                recurrence_interval: 1,
            });
            // Range: March (31 days). Master on Mar 1, virtuals: Mar 8, 15, 22, 29
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(4);
        });

        it('generates bi-weekly virtual tasks', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Weekly,
                recurrence_interval: 2, // every 2 weeks
            });
            // Range: March. Master on Mar 1, virtuals: Mar 15, Mar 29
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(2);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  4. Monthly recurrence
    // ══════════════════════════════════════════════════════════

    describe('Monthly recurrence', () => {
        it('generates monthly virtual tasks', () => {
            const task = makeTask({
                scheduled_date: '2025-01-15T00:00:00.000Z',
                recurrence_type: RecurrenceType.Monthly,
                recurrence_interval: 1,
            });
            // Range: entire 2025. Master on Jan 15, then Feb 15, Mar 15, ..., Dec 15 = 11 virtual
            const result = getProjectedTasks([task], utc(2025, 1, 1), utc(2025, 12, 31));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(11);
        });

        it('generates quarterly tasks (monthly interval = 3)', () => {
            const task = makeTask({
                scheduled_date: '2025-01-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Monthly,
                recurrence_interval: 3,
            });
            // Range: entire 2025. Master on Jan 1, virtuals: Apr 1, Jul 1, Oct 1
            const result = getProjectedTasks([task], utc(2025, 1, 1), utc(2025, 12, 31));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(3);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  5. Yearly recurrence
    // ══════════════════════════════════════════════════════════

    describe('Yearly recurrence', () => {
        it('generates yearly virtual tasks', () => {
            const task = makeTask({
                scheduled_date: '2025-06-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Yearly,
                recurrence_interval: 1,
            });
            // Range: 2025-2028 (4 years). Master on 2025-06-01, virtuals: 2026, 2027, 2028
            const result = getProjectedTasks([task], utc(2025, 1, 1), utc(2028, 12, 31));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(3);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  6. recurrence_end_date
    // ══════════════════════════════════════════════════════════

    describe('recurrence_end_date', () => {
        it('stops generating virtual tasks after recurrence_end_date', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
                recurrence_end_date: '2025-03-04T00:00:00.000Z',
            });
            // Range: March 1-10. But recurrence ends on Mar 4, so virtuals: Mar 2, 3, 4
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 10));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(3);
        });

        it('recurrence_end_date before rangeStart produces no virtual tasks', () => {
            const task = makeTask({
                scheduled_date: '2025-01-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
                recurrence_end_date: '2025-01-10T00:00:00.000Z',
            });
            // Range: March. All recurrences ended in January.
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(0);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  7. Exceptions (original_task_id)
    // ══════════════════════════════════════════════════════════

    describe('Exception handling', () => {
        it('skips virtual generation for dates with a real exception', () => {
            const masterTask = makeTask({
                id: 'master-1',
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
            });

            // Exception replaces March 3
            const exceptionTask = makeTask({
                id: 'exception-1',
                scheduled_date: '2025-03-03T00:00:00.000Z',
                original_task_id: 'master-1', // Points to master
                status: MaintenanceStatus.Completed,
            });

            const result = getProjectedTasks(
                [masterTask, exceptionTask],
                utc(2025, 3, 1),
                utc(2025, 3, 5),
            );

            // Real: master (Mar 1) + exception (Mar 3) = 2 real
            const real = result.filter(r => !r.isVirtual);
            expect(real).toHaveLength(2);

            // Virtual: Mar 2, 4, 5 (Mar 3 is blocked by exception) = 3
            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(3);

            // Confirm no virtual task on March 3
            const virtualDates = virtual.map(v => v.date.toISOString().split('T')[0]);
            expect(virtualDates).not.toContain('2025-03-03');
        });

        it('multiple exceptions for the same master task', () => {
            const masterTask = makeTask({
                id: 'master-1',
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
            });

            const exception1 = makeTask({
                id: 'exc-1',
                scheduled_date: '2025-03-02T00:00:00.000Z',
                original_task_id: 'master-1',
            });

            const exception2 = makeTask({
                id: 'exc-2',
                scheduled_date: '2025-03-04T00:00:00.000Z',
                original_task_id: 'master-1',
            });

            const result = getProjectedTasks(
                [masterTask, exception1, exception2],
                utc(2025, 3, 1),
                utc(2025, 3, 5),
            );

            // Real: master(Mar1) + exc1(Mar2) + exc2(Mar4) = 3
            const real = result.filter(r => !r.isVirtual);
            expect(real).toHaveLength(3);

            // Virtual: Mar 3, Mar 5 (Mar 2 and Mar 4 blocked) = 2
            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(2);
        });

        it('exception tasks themselves are not used for virtual projection', () => {
            // An exception task (has original_task_id) should NOT generate virtuals of its own
            const exceptionTask = makeTask({
                id: 'exc-1',
                scheduled_date: '2025-03-03T00:00:00.000Z',
                original_task_id: 'master-1',
                recurrence_type: RecurrenceType.Daily, // Even if it has recurrence fields
                recurrence_interval: 1,
            });

            const result = getProjectedTasks([exceptionTask], utc(2025, 3, 1), utc(2025, 3, 10));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(0);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  8. Master task outside range, virtuals inside range
    // ══════════════════════════════════════════════════════════

    describe('Master task before range', () => {
        it('still generates virtual tasks that fall within range', () => {
            const task = makeTask({
                scheduled_date: '2025-01-01T00:00:00.000Z', // Master in January
                recurrence_type: RecurrenceType.Monthly,
                recurrence_interval: 1,
            });
            // Range: March only
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 31));

            // Master (Jan 1) is outside range, so no real task
            const real = result.filter(r => !r.isVirtual);
            expect(real).toHaveLength(0);

            // Virtual: Mar 1 is in range
            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(1);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  9. Multiple tasks
    // ══════════════════════════════════════════════════════════

    describe('Multiple tasks', () => {
        it('handles mix of recurring and non-recurring tasks', () => {
            const recurringTask = makeTask({
                id: 'recurring-1',
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Weekly,
                recurrence_interval: 1,
            });

            const singleTask = makeTask({
                id: 'single-1',
                scheduled_date: '2025-03-10T00:00:00.000Z',
            });

            const result = getProjectedTasks(
                [recurringTask, singleTask],
                utc(2025, 3, 1),
                utc(2025, 3, 31),
            );

            // Real: recurring master (Mar 1) + single (Mar 10) = 2
            const real = result.filter(r => !r.isVirtual);
            expect(real).toHaveLength(2);

            // Virtual: weekly from recurring = Mar 8, 15, 22, 29 = 4
            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(4);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  10. Default interval
    // ══════════════════════════════════════════════════════════

    describe('Default interval', () => {
        it('uses interval=1 when recurrence_interval is undefined', () => {
            const task = makeTask({
                scheduled_date: '2025-03-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: undefined,
            });
            // Range: Mar 1-5. With interval=1: virtuals on Mar 2, 3, 4, 5
            const result = getProjectedTasks([task], utc(2025, 3, 1), utc(2025, 3, 5));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual).toHaveLength(4);
        });
    });

    // ══════════════════════════════════════════════════════════
    //  11. Safety counter (prevents infinite loop)
    // ══════════════════════════════════════════════════════════

    describe('Safety counter', () => {
        it('does not exceed 2000 iterations even with a huge range', () => {
            const task = makeTask({
                scheduled_date: '2000-01-01T00:00:00.000Z',
                recurrence_type: RecurrenceType.Daily,
                recurrence_interval: 1,
            });
            // Range covering 10 years (~3650 days) — should cap at 2000
            const result = getProjectedTasks([task], utc(2000, 1, 1), utc(2010, 1, 1));

            const virtual = result.filter(r => r.isVirtual);
            expect(virtual.length).toBeLessThanOrEqual(2000);
        });
    });
});
