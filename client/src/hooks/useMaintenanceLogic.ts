import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { MaintenanceTaskItem, MaintenanceStatus, SpecialistRole, EquipmentItem, SpecialistItem, PaginatedResponse, RecurrenceType, DirectoryItem } from '../types';
import * as api from '../services/api';
import { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatDateForApi, parseDateForPicker, prepareDateForRequest, parseDate } from '../utils/helpers';
import subDays from 'date-fns/subDays';

export const useMaintenanceLogic = (layoutRef: React.RefObject<ResourcePageLayoutRef>) => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();
    const userRole = specialist?.specialist_role || null;
    const isGuest = userRole === SpecialistRole.Guest;

    const [viewMode, setViewMode] = React.useState<'calendar' | 'list'>('calendar');

    // Calendar Data State
    const [calendarTasks, setCalendarTasks] = React.useState<MaintenanceTaskItem[]>([]);
    const [isCalendarLoading, setIsCalendarLoading] = React.useState(false);

    const [modalState, setModalState] = React.useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: MaintenanceTaskItem | null;
        editScope?: 'single' | 'series';
    }>({ mode: null, currentItem: null });

    // Recurrence Modal State
    const [recurrenceModalOpen, setRecurrenceModalOpen] = React.useState(false);
    const [pendingEditTask, setPendingEditTask] = React.useState<MaintenanceTaskItem | null>(null);

    const [equipmentList, setEquipmentList] = React.useState<EquipmentItem[]>([]);
    const [specialists, setSpecialists] = React.useState<SpecialistItem[]>([]);
    const [categories, setCategories] = React.useState<DirectoryItem[]>([]);

    // Deep Linking
    React.useEffect(() => {
        const viewId = searchParams.get('viewId');
        if (viewId) {
            api.getMaintenanceTaskById(viewId).then(task => {
                if (task) {
                    setModalState({ mode: 'view', currentItem: task });
                }
            }).catch(err => {
                console.error("Maintenance task from URL not found", err);
                addToast("Задача по ссылке не найдена", "error");
            });
        }
    }, [searchParams]);

    // Load dependencies
    React.useEffect(() => {
        const fetchDependencies = async () => {
            const [fetchedEquipment, fetchedSpecialists, fetchedDirectories] = await Promise.all([
                api.getEquipment(1, 1000, { status: 'Все', type: 'Все', location: 'Все' }),
                api.getSpecialists(),
                api.getDirectories()
            ]);
            setEquipmentList(fetchedEquipment.data);
            setSpecialists(fetchedSpecialists.filter(s => s.specialist_role !== SpecialistRole.Guest));
            setCategories(fetchedDirectories.maintenanceCategories);
        };
        fetchDependencies();
    }, []);

    // Load Calendar Data
    const fetchCalendarData = React.useCallback(async () => {
        if (viewMode !== 'calendar') return;
        setIsCalendarLoading(true);
        try {
            const response = await api.getMaintenanceTasks(1, 1000, { status: 'Все', specialist: 'Все', title: '', equipment: '', category: 'Все' });
            setCalendarTasks(response.data);
        } catch (error) {
            console.error("Failed to load calendar tasks", error);
        } finally {
            setIsCalendarLoading(false);
        }
    }, [viewMode]);

    React.useEffect(() => {
        fetchCalendarData();
    }, [fetchCalendarData]);

    const fetchPageData = React.useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<MaintenanceTaskItem>> => {
        return api.getMaintenanceTasks(page, pageSize, filters);
    }, []);

    const handleCloseModal = () => {
        setModalState({ mode: null, currentItem: null });
        if (searchParams.get('viewId')) {
            setSearchParams(prev => {
                const newParams = new URLSearchParams(prev);
                newParams.delete('viewId');
                return newParams;
            }, { replace: true });
        }
    };

    const handleSaveSuccess = async (savedItemId?: string) => {
        if (viewMode === 'list') {
            layoutRef.current?.refreshData();
        } else {
            fetchCalendarData();
        }
        if (savedItemId) {
            try {
                const refreshed = await api.getMaintenanceTaskById(savedItemId);
                if (refreshed) {
                    openViewModal(refreshed);
                } else {
                    handleCloseModal();
                }
            } catch {
                handleCloseModal();
            }
        } else {
            handleCloseModal();
        }
    };

    // Main Edit Request Handler (Intercepts edit clicks)
    const handleEditRequest = (item: MaintenanceTaskItem) => {
        const isVirtual = item.id.startsWith('virtual_');
        const isRecurringMaster = item.recurrence_type && item.recurrence_type !== RecurrenceType.None;

        if (isVirtual || isRecurringMaster) {
            setPendingEditTask(item);
            setRecurrenceModalOpen(true);
        } else {
            openEditModal(item, 'single');
        }
    };

    const handleRecurrenceSelection = async (scope: 'single' | 'series') => {
        setRecurrenceModalOpen(false);
        if (!pendingEditTask) return;

        if (scope === 'series') {
            let masterId = pendingEditTask.id;

            if (pendingEditTask.id.startsWith('virtual_')) {
                const idWithoutPrefix = pendingEditTask.id.replace('virtual_', '');
                const dateIndex = idWithoutPrefix.search(/_\d{4}-\d{2}-\d{2}/);

                if (dateIndex !== -1) {
                    masterId = idWithoutPrefix.substring(0, dateIndex);
                }
            }

            try {
                const masterTask = await api.getMaintenanceTaskById(masterId);

                if (masterTask) {
                    const seriesData = {
                        ...masterTask,
                        scheduled_date: pendingEditTask.scheduled_date
                    };
                    openEditModal(seriesData, 'series');
                } else {
                    addToast("Не удалось найти родительскую задачу", "error");
                }
            } catch (e) {
                console.error(e);
                addToast("Ошибка загрузки задачи", "error");
            }

        } else {
            openEditModal(pendingEditTask, 'single');
        }
    };

    const openEditModal = (item: MaintenanceTaskItem, scope: 'single' | 'series') => {
        let editItem = { ...item };

        if (scope === 'single' && item.id.startsWith('virtual_')) {
            editItem.recurrence_type = RecurrenceType.None;
            editItem.recurrence_interval = 1;
            editItem.recurrence_end_date = undefined;
        }

        setModalState({
            mode: 'edit',
            currentItem: {
                ...editItem,
                scheduled_date: parseDateForPicker(editItem.scheduled_date),
                completion_date: parseDateForPicker(editItem.completion_date),
                recurrence_end_date: parseDateForPicker(editItem.recurrence_end_date)
            } as any,
            editScope: scope
        });
    };

    const handleSaveTask = async (formData: MaintenanceTaskItem) => {
        try {
            const scheduledAt = prepareDateForRequest(formData.scheduled_date, false);
            const completedAt = prepareDateForRequest(formData.completion_date, false);
            const recurrenceEnd = prepareDateForRequest(formData.recurrence_end_date, false);

            let status = formData.status;
            if (completedAt) {
                status = MaintenanceStatus.Completed;
            }

            const payload = {
                title: formData.title,
                description: formData.description,
                equipment_id: formData.equipment_id,
                specialist_id: formData.specialist_id,
                category_id: formData.category_id,
                scheduled_date: scheduledAt || '',
                completion_date: completedAt,
                status: status,
                recurrence_type: formData.recurrence_type,
                recurrence_interval: Number(formData.recurrence_interval) || 1,
                recurrence_end_date: recurrenceEnd
            };

            let savedId: string | undefined;

            if (modalState.mode === 'new') {
                const created = await api.createMaintenanceTask(payload);
                addToast('Задача успешно создана!', 'success');
                savedId = created?.id;
            }
            else if (modalState.mode === 'edit') {
                if (modalState.editScope === 'single' && formData.id.startsWith('virtual_')) {
                    let parentId = '';
                    const idWithoutPrefix = formData.id.replace('virtual_', '');
                    const dateIndex = idWithoutPrefix.search(/_\d{4}-\d{2}-\d{2}/);

                    if (dateIndex !== -1) {
                        parentId = idWithoutPrefix.substring(0, dateIndex);
                    }

                    const created = await api.createMaintenanceTask({
                        ...payload,
                        original_task_id: parentId,
                        recurrence_type: RecurrenceType.None
                    });
                    addToast('Создано исключение из серии!', 'success');
                    savedId = created?.id;
                } else {
                    if (modalState.editScope === 'series' && pendingEditTask && pendingEditTask.id.startsWith('virtual_')) {
                        const newStartDate = parseDate(payload.scheduled_date);
                        if (newStartDate) {
                            const cutOffDate = subDays(newStartDate, 1);
                            await api.updateMaintenanceTask({
                                id: formData.id,
                                recurrence_end_date: formatDateForApi(cutOffDate, false)
                            });

                            const created = await api.createMaintenanceTask(payload);
                            addToast('Серия разделена! Изменения применены к будущим событиям.', 'success');
                            savedId = created?.id;
                        }
                    } else {
                        await api.updateMaintenanceTask({
                            id: formData.id,
                            ...payload
                        });
                        savedId = formData.id;

                        if (modalState.editScope === 'series') {
                            addToast('Серия задач обновлена!', 'success');
                        } else {
                            addToast('Задача обновлена!', 'success');
                        }
                    }
                }
            }
            handleSaveSuccess(savedId);
        } catch (error: any) {
            console.warn("Validation warning during maintenance task save:", error.message);
            throw error;
        }
    };

    const getStatusOptions = () => Object.values(MaintenanceStatus).map(s => ({ key: s, value: s }));

    const openCreateModal = () => {
        setModalState({
            mode: 'new',
            currentItem: {
                scheduled_date: new Date(),
                recurrence_type: RecurrenceType.None,
                recurrence_interval: 1
            } as any
        });
    };

    const openViewModal = (item: MaintenanceTaskItem) => {
        setModalState({
            mode: 'view',
            currentItem: {
                ...item,
                scheduled_date: parseDateForPicker(item.scheduled_date),
                completion_date: parseDateForPicker(item.completion_date),
                recurrence_end_date: parseDateForPicker(item.recurrence_end_date)
            } as any
        });
    };

    return {
        userRole, isGuest,
        viewMode, setViewMode,
        calendarTasks, isCalendarLoading,
        modalState, recurrenceModalOpen, setRecurrenceModalOpen,
        pendingEditTask,
        equipmentList, specialists, categories,
        fetchPageData, fetchCalendarData,
        openCreateModal, openViewModal,
        handleCloseModal, handleSaveSuccess,
        handleEditRequest, handleRecurrenceSelection, handleSaveTask,
        getStatusOptions
    };
};
