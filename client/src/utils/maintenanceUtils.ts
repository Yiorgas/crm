
import { 
    addDays, addWeeks, addMonths, addYears, 
    isBefore, isAfter, 
} from 'date-fns';
import { MaintenanceTaskItem, MaintenanceStatus, RecurrenceType } from '../types';
import { parseDate, formatDateForApi } from './helpers';

export interface CalendarTask {
    date: Date;
    task: MaintenanceTaskItem;
    isVirtual: boolean;
}

export const getProjectedTasks = (tasks: MaintenanceTaskItem[], rangeStart: Date, rangeEnd: Date): CalendarTask[] => {
    const result: CalendarTask[] = [];
    const exceptionsMap = new Map<string, Set<string>>(); // MasterID -> Set of ISO Date Strings (YYYY-MM-DD)

    // 1. First pass: Identify "Real" tasks and index Exceptions
    tasks.forEach(task => {
        const taskStart = parseDate(task.scheduled_date);
        if (!taskStart) return;

        // If this task is an exception (points to a master), record the date to block virtual generation
        if (task.original_task_id) {
            // We use the date part of the ISO string as the key to block specific days
            // formatDateForApi with false returns YYYY-MM-DD part from ISO
            const dateKey = formatDateForApi(taskStart, false)?.split('T')[0];
            if (dateKey) {
                if (!exceptionsMap.has(task.original_task_id)) {
                    exceptionsMap.set(task.original_task_id, new Set());
                }
                exceptionsMap.get(task.original_task_id)?.add(dateKey);
            }
        }

        // Add real task to result if in range
        if (taskStart >= rangeStart && taskStart <= rangeEnd) {
            result.push({ date: taskStart, task, isVirtual: false });
        }
    });

    // 2. Second pass: Project Virtual Tasks
    tasks.forEach(task => {
        // Skip if this is an exception itself, or not recurring
        if (task.original_task_id || !task.recurrence_type || task.recurrence_type === RecurrenceType.None) return;

        const taskStart = parseDate(task.scheduled_date);
        if (!taskStart) return;

        let pointer = new Date(taskStart);
        const interval = task.recurrence_interval || 1;
        const recurrenceEnd = task.recurrence_end_date ? parseDate(task.recurrence_end_date) : null;

        let safetyCounter = 0;
        
        // Start the loop. We need to project occurrences until we pass the rangeEnd
        while (isBefore(pointer, rangeEnd) && safetyCounter < 2000) {
            // Calculate next date FIRST, based on recurrence type (unless it's the very first instance, handled by "Real" pass? 
            // Actually, the "Master" task usually represents the first instance. 
            // So we should start advancing immediately to find *subsequent* virtual instances.
            
            switch (task.recurrence_type) {
                case RecurrenceType.Daily: pointer = addDays(pointer, interval); break;
                case RecurrenceType.Weekly: pointer = addWeeks(pointer, interval); break;
                case RecurrenceType.Monthly: pointer = addMonths(pointer, interval); break;
                case RecurrenceType.Yearly: pointer = addYears(pointer, interval); break;
            }
            
            safetyCounter++;

            // Check end constraints
            if (recurrenceEnd && isAfter(pointer, recurrenceEnd)) break;
            
            // Check for exceptions (collisions)
            const dateStr = formatDateForApi(pointer, false)?.split('T')[0]; // YYYY-MM-DD
            const hasException = dateStr && exceptionsMap.get(task.id)?.has(dateStr);

            if (hasException) {
                continue; // Skip generating virtual task for this date, because a real exception exists
            }

            // Add if in view
            if (pointer >= rangeStart && pointer <= rangeEnd) {
                const isoDate = formatDateForApi(new Date(pointer), false) || '';
                result.push({ 
                    date: new Date(pointer), 
                    task: { 
                        ...task, 
                        id: `virtual_${task.id}_${isoDate}`, // Generate unique ID for virtual task
                        status: MaintenanceStatus.Scheduled, // Projections are always scheduled
                        scheduled_date: isoDate // Update displayed date for this instance
                    }, 
                    isVirtual: true 
                });
            }
        }
    });
    return result;
};
