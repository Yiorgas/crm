
import * as React from 'react';
import { MaintenanceTaskItem, MaintenanceStatus, Column, RecurrenceType } from '../types';
import * as api from '../services/api';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import DynamicIcon from '../components/icons';
import { getBadgeStyles, formatDateForDisplay, parseDateForPicker } from '../utils/helpers';
import ResourceFormModal from '../components/ResourceFormModal';
import DatePickerInput from '../components/DatePickerInput';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import { useToast } from '../contexts/ToastContext';
import MaintenanceCalendar from '../components/MaintenanceCalendar';
import MaintenanceForm from '../components/forms/MaintenanceForm';
import RecurrenceSelectionModal from '../components/RecurrenceSelectionModal';
import { useMaintenanceLogic } from '../hooks/useMaintenanceLogic';

const MaintenancePage: React.FC = () => {
    const layoutRef = React.useRef<ResourcePageLayoutRef>(null);
    const { addToast } = useToast();

    const {
        userRole, isGuest,
        viewMode, setViewMode,
        calendarTasks, isCalendarLoading,
        modalState, recurrenceModalOpen, setRecurrenceModalOpen,
        equipmentList, specialists, categories,
        fetchPageData, fetchCalendarData,
        openCreateModal, openViewModal,
        handleCloseModal, handleSaveSuccess,
        handleEditRequest, handleRecurrenceSelection, handleSaveTask,
        getStatusOptions
    } = useMaintenanceLogic(layoutRef);

    const columns: Column<MaintenanceTaskItem>[] = [
        { key: 'scheduled_date', header: 'Дата', sortKey: 'scheduled_date', render: item => formatDateForDisplay(item.scheduled_date, false) },
        { key: 'title', header: 'Название работ', render: item => <span className="font-medium">{item.title}</span> },
        { key: 'category_name', header: 'Категория', render: item => <span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.category_name}</span> },
        { key: 'recurrence_type', header: 'Повтор', render: item => item.recurrence_type && item.recurrence_type !== RecurrenceType.None ? <span className="text-xs bg-gray-100 px-2 py-1 rounded">↻ {item.recurrence_type}</span> : '—' },
        { key: 'equipment_name', header: 'Оборудование', render: item => <span className="text-xs">{item.equipment_name} <span className="text-text-secondary">({item.equipment_inv_number})</span></span> },
        { key: 'status', header: 'Статус', sortKey: 'status', render: item => <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status}</span> },
        { key: 'specialist_name', header: 'Исполнитель', className: 'hidden md:table-cell', render: item => item.specialist_name },
    ];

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
                                onTaskClick={(task) => openViewModal(task)}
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
                        view: item => openViewModal(item),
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
                                <span className="flex items-center gap-2"><DynamicIcon name="CalendarIcon" className="w-3 h-3" /> {formatDateForDisplay(item.scheduled_date, false)}</span>
                                <span className="flex items-center gap-2"><DynamicIcon name="WrenchScrewdriverIcon" className="w-3 h-3" /> {item.equipment_name}</span>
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
                            <td className="p-2 align-top"><StyledInput type="text" name="title" placeholder="Название..." value={filters.title} onChange={handleFilterChange} /></td>
                            <td className="p-2 align-top"><StyledSelect name="category" value={filters.category} onChange={handleFilterChange}><option value="Все">Все</option>{categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}</StyledSelect></td>
                            <td className="p-2 align-top"></td>
                            <td className="p-2 align-top"><StyledInput type="text" name="equipment" placeholder="Оборудование..." value={filters.equipment} onChange={handleFilterChange} /></td>
                            <td className="p-2 align-top"><StyledSelect name="status" value={filters.status} onChange={handleFilterChange}><option value="Все">Все</option>{getStatusOptions().map(s => <option key={s.key} value={s.value}>{s.value}</option>)}</StyledSelect></td>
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
                                        <h4 className="text-xs text-blue-700 uppercase font-bold flex items-center"><DynamicIcon name="ArrowUturnLeftIcon" className="w-3 h-3 mr-1" /> Повторение</h4>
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
