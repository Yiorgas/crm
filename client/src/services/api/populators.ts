import { _getConsumableStatus } from './client';
import {
    DetailedRequestItem, RawRequestItem, RequestStatus, RequestPriority, UsedConsumable,
    EquipmentItem, RawEquipmentItem, EquipmentItemStatus,
    ConsumableItem, ConsumableStatus,
    InstructionItem, RawInstructionItem, InstructionStatus,
    MaintenanceTaskItem, RawMaintenanceTask, MaintenanceStatus
} from '../../types';

// Hardcoded colors for fallbacks or computed statuses
const STATUS_COLORS: Record<string, string> = {
    [MaintenanceStatus.Completed]: '#10B981', // Green
    [MaintenanceStatus.Overdue]: '#EF4444',   // Red
    [MaintenanceStatus.Scheduled]: '#3B82F6', // Blue
    [MaintenanceStatus.InProgress]: '#F59E0B', // Orange
    [ConsumableStatus.InStock]: '#10B981',
    [ConsumableStatus.LowStock]: '#F59E0B',
    [ConsumableStatus.OutOfStock]: '#EF4444',
    [ConsumableStatus.Archived]: '#6B7280',
};

export const populateRequest = (req: RawRequestItem & any): DetailedRequestItem => {
    // API v2: fields are already populated by the backend join
    return {
        ...req,
        initiator_name: req.initiator_name || 'Неизвестный',
        specialist_name: req.specialist_name || 'Не назначен',
        category_name: req.category_name || 'Без категории',
        priority_name: req.priority_name || RequestPriority.Medium,
        status_name: req.status_name || RequestStatus.Open,
        priority_color: req.priority_color || '#6B7280',
        status_color: req.status_color || '#6B7280',
        category_color: req.category_color || '#6B7280',
        used_consumables: req.consumables || [], // Use 'consumables' from API response (GET /:id)
        attachments: req.attachments || [],      // Use 'attachments' from API response (GET /:id)
    };
};

export const populateEquipment = (item: RawEquipmentItem & any): EquipmentItem => {
    return {
        ...item,
        responsible_person_name: item.responsible_person_name || '—',
        type_name: item.type_name || 'N/A',
        status_name: item.status_name || EquipmentItemStatus.InStock,
        location_name: item.location_name || 'N/A',
        status_color: item.status_color || '#6B7280',
        type_color: item.type_color || '#6B7280',
        location_color: item.location_color || '#6B7280',
        created_by_name: item.creator_name || 'Система',
    };
};

export const populateConsumable = (item: ConsumableItem & any): ConsumableItem => {
    // We still calculate status dynamically based on current quantity vs minStock
    // ignoring backend status for the calculation if we want client-side reactivity, 
    // but typically we should trust backend. 
    // However, existing logic preferred dynamic calculation.
    const statusName = _getConsumableStatus(item.consumable_quantity, item.consumable_min_stock, item.consumable_status);

    return {
        ...item,
        type_name: item.type_name || 'N/A',
        location_name: item.location_name || 'N/A',
        consumable_status: statusName,
        consumable_status_color: STATUS_COLORS[statusName] || item.consumable_status_color || '#6B7280',
        type_color: item.type_color || '#6B7280',
        location_color: item.location_color || '#6B7280',
    }
};

export const populateInstruction = (inst: RawInstructionItem & any): InstructionItem => {
    return {
        ...inst,
        author_name: inst.author_name || 'Неизвестный',
        category_name: inst.category_name || 'Без категории',
        status_name: inst.status_name || InstructionStatus.Active,
        status_color: inst.status_color || '#6B7280',
        category_color: inst.category_color || '#6B7280',
        screenshots: inst.screenshots || [], // Expect API to pass them if needed
    };
};

export const populateMaintenance = (task: RawMaintenanceTask & any): MaintenanceTaskItem => {
    let statusColor = STATUS_COLORS[task.status] || '#6B7280';

    return {
        ...task,
        equipment_name: task.equipment_name || 'Неизвестное оборудование',
        equipment_inv_number: task.equipment_inv_number || '—',
        specialist_name: task.specialist_name || 'Не назначен',
        status_color: statusColor,
        category_name: task.category_name || 'Общее',
        category_color: task.category_color || '#6B7280',
    };
};
