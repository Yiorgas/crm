
import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { MaintenanceTaskItem, MaintenanceStatus, SpecialistRole, Column, EquipmentItem, SpecialistItem, PaginatedResponse, RecurrenceType, DirectoryItem } from '../types';
import * as api from '../services/api';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import DynamicIcon from '../components/icons';
import { getBadgeStyles, formatDateForApi, parseDateForPicker, prepareDateForRequest, parseDate, formatDateForDisplay } from '../utils/helpers';
import ResourceFormModal from '../components/ResourceFormModal';
import { useAuth } from '../contexts/AuthContext';
import DatePickerInput from '../components/DatePickerInput';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import { useToast } from '../contexts/ToastContext';
import MaintenanceCalendar from '../components/MaintenanceCalendar';
import MaintenanceForm from '../components/forms/MaintenanceForm';
import RecurrenceSelectionModal from '../components/RecurrenceSelectionModal';
import subDays from 'date-fns/subDays';

const MaintenancePage: React.FC = () => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();
    const userRole = specialist?.specialist_role || null;
    const layoutRef = React.useRef<ResourcePageLayoutRef>(null);
    const [viewMode, setViewMode] = React.useState<'calendar' | 'list'>('calendar');
    
    // Calendar Data State
    const [calendarTasks, setCalendarTasks] = React.useState<MaintenanceTaskItem[]>([]);
    const [isCalendarLoading, setIsCalendarLoading] = React.useState(false);

    const [modalState, setModalState] = React.useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: MaintenanceTaskItem | null;
        editScope?: 'single' | 'series'; // Track if we are editing a single instance or the master
    }>({ mode: null, currentItem: null });

    // Check for Deep Linking (viewId in URL)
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

    // Recurrence Modal State
    const [recurrenceModalOpen, setRecurrenceModalOpen] = React.useState(false);
    const [pendingEditTask, setPendingEditTask] = React.useState<MaintenanceTaskItem | null>(null);

    const [equipmentList, setEquipmentList] = React.useState<EquipmentItem[]>([]);
    const [specialists, setSpecialists] = React.useState<SpecialistItem[]>([]);
    const [categories, setCategories] = React.useState<DirectoryItem[]>([]);

    const isGuest = userRole === SpecialistRole.Guest;

    // Load dependencies
    React.useEffect(() => {
        const fetchDependencies = async () => {
            const [fetchedEquipment, fetchedSpecialists, fetchedDirectories] = await Promise.all([
                api.getEquipment(1, 1000, { status: 'Все', type: 'Все', location: 'Все' }), // Get active equipment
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
        // Clear viewId from URL
        if (searchParams.get('viewId')) {
            setSearchParams(prev => { 
                const newParams = new URLSearchParams(prev);
                newParams.delete('viewId');
                return newParams; 
            }, { replace: true });
        }
    };

    const handleSaveSuccess = () => {
        handleCloseModal();
        if (viewMode === 'list') {
            layoutRef.current?.refreshData();
        } else {
            fetchCalendarData();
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
            // Standard single task
            openEditModal(item, 'single');
        }
    };

    const handleRecurrenceSelection = async (scope: 'single' | 'series') => {
        setRecurrenceModalOpen(false);
        if (!pendingEditTask) return;

        if (scope === 'series') {
            // Fetch the master task data safely via API
            let masterId = pendingEditTask.id;
            
            if (pendingEditTask.id.startsWith('virtual_')) {
                const idWithoutPrefix = pendingEditTask.id.replace('virtual_', '');
                const dateIndex = idWithoutPrefix.search(/_\d{4}-\d{2}-\d{2}/);
                
                if (dateIndex !== -1) {
                    masterId = idWithoutPrefix.substring(0, dateIndex);
                }
            }
            
            try {
                // Use explicit ID lookup to bypass page filters
                const masterTask = await api.getMaintenanceTaskById(masterId);
                
                if (masterTask) {
                    // When editing a series from a future instance, override start date
                    // to reflect the clicked instance if we decide to "Split"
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
            // Scope: Single (Exception)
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

            // Logic branch based on Mode and Scope
            if (modalState.mode === 'new') {
                await api.createMaintenanceTask(payload);
                addToast('Задача успешно создана!', 'success');
            } 
            else if (modalState.mode === 'edit') {
                if (modalState.editScope === 'single' && formData.id.startsWith('virtual_')) {
                    // Detach: Create NEW task based on this virtual one
                    let parentId = '';
                    const idWithoutPrefix = formData.id.replace('virtual_', '');
                    const dateIndex = idWithoutPrefix.search(/_\d{4}-\d{2}-\d{2}/);
                    
                    if (dateIndex !== -1) {
                        parentId = idWithoutPrefix.substring(0, dateIndex);
                    }
                    
                    await api.createMaintenanceTask({
                        ...payload,
                        original_task_id: parentId, // Link to parent for "shadowing" logic in calendar
                        recurrence_type: RecurrenceType.None // Exception is always single
                    });
                    addToast('Создано исключение из серии!', 'success');
                } else {
                    // Logic for Series editing (Splitting vs Updating)
                    if (modalState.editScope === 'series' && pendingEditTask && pendingEditTask.id.startsWith('virtual_')) {
                        // "Split" the series:
                        // 1. Terminate the OLD master at [NewStartDate - 1 day]
                        const newStartDate = parseDate(payload.scheduled_date);
                        if (newStartDate) {
                            const cutOffDate = subDays(newStartDate, 1);
                            await api.updateMaintenanceTask({
                                id: formData.id, // ID of the original master
                                recurrence_end_date: formatDateForApi(cutOffDate, false)
                            });
                            
                            // 2. Create NEW master starting from selected date
                            await api.createMaintenanceTask(payload);
                            addToast('Серия разделена! Изменения применены к будущим событиям.', 'success');
                        }
                    } else {
                        // Standard update (Series Master OR Simple Task, no splitting)
                        await api.updateMaintenanceTask({
                            id: formData.id,
                            ...payload
                        });
                        
                        if (modalState.editScope === 'series') {
                            addToast('Серия задач обновлена!', 'success');
                        } else {
                            addToast('Задача обновлена!', 'success');
                        }
                    }
                }
            }
            handleSaveSuccess();
        } catch (error: any) {
            console.warn("Validation warning during maintenance task save:", error.message);
            throw error;
        }
    };

    const columns: Column<MaintenanceTaskItem>[] = [
        { key: 'scheduled_date', header: 'Дата', sortKey: 'scheduled_date', render: item => formatDateForDisplay(item.scheduled_date, false) },
        { key: 'title', header: 'Название работ', render: item => <span className="font-medium">{item.title}</span> },
        { key: 'category_name', header: 'Категория', render: item => <span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.category_name}</span> },
        { key: 'recurrence_type', header: 'Повтор', render: item => item.recurrence_type && item.recurrence_type !== RecurrenceType.None ? <span className="text-xs bg-gray-100 px-2 py-1 rounded">↻ {item.recurrence_type}</span> : '—' },
        { key: 'equipment_name', header: 'Оборудование', render: item => <span className="text-xs">{item.equipment_name} <span className="text-text-secondary">({item.equipment_inv_number})</span></span> },
        { key: 'status', header: 'Статус', sortKey: 'status', render: item => <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status}</span> },
        { key: 'specialist_name', header: 'Исполнитель', className: 'hidden md:table-cell', render: item => item.specialist_name },
    ];

    const getStatusOptions = () => Object.values(MaintenanceStatus).map(s => <option key={s} value={s}>{s}</option>);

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

    const ActionButtons = () => (
        <>
            <button onClick={openCreateModal} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50" disabled={isGuest}>
                <DynamicIcon name="PlusIcon" className="w-4 h-4" />
                <span>Задача</span>
            </button>

            <div className="flex bg-gray-100 dark:bg-dark-content-bg p-1 rounded-md">
                <button 
                    onClick={() => setViewMode('calendar')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center ${viewMode === 'calendar' ? 'bg-white dark:bg-dark-card-bg shadow text-teal-custom' : 'text-text-secondary hover:text-text-main'}`}
                >
                    <DynamicIcon name="CalendarIcon" className="w-3 h-3 mr-1.5" />
                    Календарь
                </button>
                <button 
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center ${viewMode === 'list' ? 'bg-white dark:bg-dark-card-bg shadow text-teal-custom' : 'text-text-secondary hover:text-text-main'}`}
                >
                    <DynamicIcon name="ClipboardListIcon" className="w-3 h-3 mr-1.5" />
                    Список
                </button>
            </div>
        </>
    );

    const initialFilters = React.useMemo(() => ({ title: '', equipment: '', specialist: 'Все', category: 'Все', status: 'Все', dateFrom: null, dateTo: null }), []);

    return (
        <>
            {viewMode === 'calendar' ? (
                <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Технические работы</h2>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">Планирование обслуживания (ППР)</p>
                    </div>
                    
                    <div className="flex items-center space-x-3 flex-wrap gap-y-2 mb-6">
                        <ActionButtons />
                    </div>

                    <div className="min-h-[600px]">
                        {isCalendarLoading ? (
                            <div className="flex items-center justify-center h-96">
                                <DynamicIcon name="CogIcon" className="w-10 h-10 animate-spin text-gray-400" />
                            </div>
                        ) : (
                            <MaintenanceCalendar 
                                tasks={calendarTasks} 
                                onTaskClick={(task) => setModalState({ 
                                    mode: 'view', 
                                    currentItem: {
                                        ...task,
                                        scheduled_date: parseDateForPicker(task.scheduled_date),
                                        completion_date: parseDateForPicker(task.completion_date),
                                        recurrence_end_date: parseDateForPicker(task.recurrence_end_date)
                                    } as any 
                                })} 
                            />
                        )}
                    </div>
                </div>
            ) : (
                <ResourcePageLayout<MaintenanceTaskItem>
                    ref={layoutRef}
                    title="Технические работы"
                    subtitle="Планирование обслуживания (ППР)"
                    fetchDataFunction={fetchPageData}
                    columns={columns}
                    userRole={userRole}
                    itemActions={{
                        view: item => setModalState({ 
                            mode: 'view', 
                            currentItem: {
                                ...item,
                                scheduled_date: parseDateForPicker(item.scheduled_date),
                                completion_date: parseDateForPicker(item.completion_date),
                                recurrence_end_date: parseDateForPicker(item.recurrence_end_date)
                            } as any 
                        }),
                        // Pass handleEditRequest instead of direct state set to intercept recursion
                        edit: handleEditRequest,
                        archive: api.archiveMaintenanceTask,
                        restore: api.restoreMaintenanceTask, 
                    }}
                    initialFilters={initialFilters}
                    isArchiveView={(filters) => filters.status === MaintenanceStatus.Archived}
                    renderActionButtons={() => <ActionButtons />} 
                    renderCard={(item, actions) => (
                        <div className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow border border-gray-200 dark:border-dark-border flex flex-col gap-2">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-2">
                                    <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status}</span>
                                    {actions}
                                </div>
                            </div>
                            <h4 className="font-semibold text-text-main dark:text-dark-text-main leading-tight">{item.title}</h4>
                            <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex flex-col gap-1">
                                <span className="flex items-center gap-2"><DynamicIcon name="CalendarIcon" className="w-3 h-3"/> {formatDateForDisplay(item.scheduled_date, false)}</span>
                                <span className="flex items-center gap-2"><DynamicIcon name="WrenchScrewdriverIcon" className="w-3 h-3"/> {item.equipment_name}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-[10px] font-semibold rounded-full">{item.category_name}</span>
                                {item.recurrence_type && item.recurrence_type !== RecurrenceType.None && (
                                    <span className="bg-gray-100 text-gray-600 px-2 py-0.5 text-[10px] font-semibold rounded-full">↻ {item.recurrence_type}</span>
                                )}
                            </div>
                        </div>
                    )}
                    renderFilters={({ filters, handleFilterChange, handleDateChange }) => (
                        <>
                            {/* 1. Date */}
                            <td className="p-2 align-top min-w-[200px]">
                                <DatePickerInput 
                                    startDate={filters.dateFrom} 
                                    endDate={filters.dateTo} 
                                    onChange={(dates: any) => handleDateChange('date', dates)} 
                                    placeholderText="Период" 
                                    isClearable 
                                    selectsRange 
                                />
                            </td>
                            {/* 2. Title */}
                            <td className="p-2 align-top"><StyledInput type="text" name="title" placeholder="Название..." value={filters.title} onChange={handleFilterChange} /></td>
                            {/* 3. Category */}
                            <td className="p-2 align-top"><StyledSelect name="category" value={filters.category} onChange={handleFilterChange}><option value="Все">Все</option>{categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}</StyledSelect></td>
                            {/* 4. Recurrence (Spacer) */}
                            <td className="p-2 align-top"></td>
                            {/* 5. Equipment */}
                            <td className="p-2 align-top"><StyledInput type="text" name="equipment" placeholder="Оборудование..." value={filters.equipment} onChange={handleFilterChange} /></td>
                            {/* 6. Status */}
                            <td className="p-2 align-top"><StyledSelect name="status" value={filters.status} onChange={handleFilterChange}><option value="Все">Все</option>{getStatusOptions()}</StyledSelect></td>
                            {/* 7. Specialist */}
                            <td className="p-2 align-top hidden md:table-cell"><StyledSelect name="specialist" value={filters.specialist} onChange={handleFilterChange}><option value="Все">Все</option>{specialists.map(s => <option key={s.id} value={s.specialist_name}>{s.specialist_name}</option>)}</StyledSelect></td>
                        </>
                    )}
                />
            )}

            {/* Main Form Modal */}
            {modalState.mode && (
                <ResourceFormModal<MaintenanceTaskItem>
                    isOpen={!!modalState.mode}
                    initialMode={modalState.mode}
                    itemData={modalState.currentItem}
                    newItemData={{ 
                        scheduled_date: new Date(),
                        recurrence_type: RecurrenceType.None,
                        recurrence_interval: 1
                    } as any}
                    onClose={handleCloseModal}
                    onEdit={() => handleEditRequest(modalState.currentItem!)}
                    onSave={(formData) => handleSaveTask(formData)}
                    onSaveSuccess={handleSaveSuccess}
                    onArchive={() => {
                        if (modalState.currentItem) {
                            api.archiveMaintenanceTask([modalState.currentItem.id]).then(() => {
                                addToast('Задача архивирована!', 'success');
                                handleSaveSuccess();
                            });
                        }
                    }}
                    titleConfig={{
                        view: `Задача: ${modalState.currentItem?.title}`,
                        edit: modalState.editScope === 'series' ? 'Редактирование серии задач' : 'Редактирование задачи',
                        new: 'Планирование ТО',
                    }}
                    userRole={userRole}
                    tabs={['details']}
                    renderViewForm={(item) => (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><h4 className="text-xs text-text-secondary uppercase">Название</h4><p className="font-medium text-text-main">{item.title}</p></div>
                                <div><h4 className="text-xs text-text-secondary uppercase">Статус</h4><span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status}</span></div>
                                <div><h4 className="text-xs text-text-secondary uppercase">Дата</h4><p className="text-text-main">{formatDateForDisplay(item.scheduled_date, false)}</p></div>
                                <div><h4 className="text-xs text-text-secondary uppercase">Исполнитель</h4><p className="text-text-main">{item.specialist_name}</p></div>
                                <div><h4 className="text-xs text-text-secondary uppercase">Оборудование</h4><p className="text-text-main">{item.equipment_name} ({item.equipment_inv_number})</p></div>
                                <div><h4 className="text-xs text-text-secondary uppercase">Категория</h4><span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.category_name}</span></div>
                                {item.recurrence_type && item.recurrence_type !== RecurrenceType.None && (
                                    <div className="col-span-2 bg-blue-50 p-3 rounded-md border border-blue-100">
                                        <h4 className="text-xs text-blue-700 uppercase font-bold flex items-center"><DynamicIcon name="ArrowUturnLeftIcon" className="w-3 h-3 mr-1"/> Повторение</h4>
                                        <p className="text-sm text-blue-900 mt-1">
                                            {item.recurrence_type} (каждые {item.recurrence_interval})
                                            {item.recurrence_end_date ? ` до ${formatDateForDisplay(item.recurrence_end_date, false)}` : ''}
                                        </p>
                                    </div>
                                )}
                            </div>
                            {item.description && (
                                <div><h4 className="text-xs text-text-secondary uppercase">Описание</h4><p className="text-sm text-text-main bg-gray-50 p-3 rounded border">{item.description}</p></div>
                            )}
                        </div>
                    )}
                    renderDetailsForm={({ formData, handleChange, handleDateChange, mode }) => (
                        <MaintenanceForm 
                            formData={formData as MaintenanceTaskItem}
                            onChange={handleChange}
                            onDateChange={handleDateChange}
                            categories={categories}
                            equipmentList={equipmentList}
                            specialists={specialists}
                            mode={mode}
                        />
                    )}
                />
            )}

            {/* Recurrence Selection Modal */}
            <RecurrenceSelectionModal 
                isOpen={recurrenceModalOpen}
                onClose={() => setRecurrenceModalOpen(false)}
                onSelect={handleRecurrenceSelection}
            />
        </>
    );
};

export default MaintenancePage;
