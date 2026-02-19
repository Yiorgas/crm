import * as React from 'react';
import { DetailedRequestItem, FormRequestItem, RequestStatus, Column, FILTER_ALL } from '../types';
import * as api from '../services/api';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import DynamicIcon from '../components/icons';
import { getBadgeStyles, formatDateForDisplay } from '../utils/helpers';
import DatePickerInput from '../components/DatePickerInput';
import ResourceFormModal from '../components/ResourceFormModal';
import { useAuth } from '../contexts/AuthContext';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import RequestForm from '../components/forms/RequestForm';
import StatusChangeModal from '../components/StatusChangeModal';
import ConfirmModal from '../components/ConfirmModal';
import { useRequestsLogic } from '../hooks/useRequestsLogic';

const RequestsPage: React.FC = () => {
    const layoutRef = React.useRef<ResourcePageLayoutRef>(null);
    const consumablesSectionRef = React.useRef<HTMLDivElement>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const {
        // State
        userRole,
        isGuest,
        modalState,
        modalAttachments,
        requestHistory,
        isHistoryLoading,
        isStatusModalOpen,
        selectedIdsForStatus,
        fileToDelete,
        isDeletingFile,
        directories,
        allConsumables,

        // Setters
        setIsStatusModalOpen,
        setSelectedIdsForStatus,
        setFileToDelete,

        // Actions
        fetchPageData,
        openModal,
        closeModal,
        handleSaveRequest,
        handleSaveSuccess,
        handleValuesChange,
        handleFileUpload,
        confirmDeleteFile,
        handleBulkStatusChange,
        handleArchiveCurrentRequest
    } = useRequestsLogic(layoutRef);

    const consumablesConfig = React.useMemo(() => {
        return {
            available: allConsumables,
            initial: modalState.currentItem?.used_consumables?.map(uc => ({ consumable_id: uc.consumable_id, quantity: uc.quantity_used })) || [],
            sectionRef: consumablesSectionRef,
        };
    }, [allConsumables, modalState.currentItem]);

    const columns: Column<DetailedRequestItem>[] = [
        { key: 'request_number', header: '№', render: item => <span className="font-medium">{item.request_number}</span>, sortKey: 'request_number' },
        { key: 'request_theme', header: 'Тема', render: item => <span className="max-w-xs truncate" title={item.request_theme}>{item.request_theme}</span> },
        { key: 'initiator_name', header: 'Инициатор', render: item => item.initiator_name },
        { key: 'category_name', header: 'Категория', className: 'hidden md:table-cell', render: item => <span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.category_name}</span> },
        { key: 'priority_name', header: 'Приоритет', sortKey: 'priority_id', render: item => <span style={getBadgeStyles(item.priority_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.priority_name}</span> },
        { key: 'status_name', header: 'Статус', sortKey: 'status_id', render: item => <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status_name}</span> },
        { key: 'specialist_name', header: 'Специалист', className: 'hidden lg:table-cell', render: item => item.specialist_name },
        { key: 'request_created_at', header: 'Дата создания', render: item => formatDateForDisplay(item.request_created_at), sortKey: 'request_created_at' },
        { key: 'request_closed_at', header: 'Дата закрытия', className: 'hidden xl:table-cell', render: item => formatDateForDisplay(item.request_closed_at), sortKey: 'request_closed_at' },
    ];

    const initialFilters = React.useMemo(() => ({
        number: '', theme: '', initiator: '', category: FILTER_ALL, priority: FILTER_ALL,
        status: FILTER_ALL, specialist: FILTER_ALL, creationDateFrom: null, creationDateTo: null,
        closingDateFrom: null, closingDateTo: null,
    }), []);

    return (
        <>
            <ResourcePageLayout<DetailedRequestItem>
                ref={layoutRef}
                title="Список заявок"
                subtitle="Просмотр, создание и управление заявками в системе."
                fetchDataFunction={fetchPageData}
                columns={columns}
                userRole={userRole}
                itemActions={{
                    view: item => openModal('view', item),
                    edit: item => openModal('edit', item),
                    archive: api.archiveRequests,
                    restore: api.restoreRequests,
                }}
                initialFilters={initialFilters}
                isArchiveView={(filters) => filters.status === RequestStatus.Archived}
                renderCard={(item, actions) => (
                    <div className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow border border-gray-200 dark:border-dark-border flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                            <span className="font-mono text-xs text-text-secondary dark:text-dark-text-secondary">{item.request_number}</span>
                            <div className="flex items-center gap-2">
                                <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status_name}</span>
                                {actions}
                            </div>
                        </div>
                        <h4 className="font-semibold text-text-main dark:text-dark-text-main leading-tight">{item.request_theme}</h4>
                        <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex flex-wrap gap-x-4 gap-y-1">
                            <span className="flex items-center gap-1"><DynamicIcon name="UserCircleIcon" className="w-3 h-3" /> {item.initiator_name}</span>
                            <span className="flex items-center gap-1"><DynamicIcon name="CalendarIcon" className="w-3 h-3" /> {formatDateForDisplay(item.request_created_at)}</span>
                        </div>
                        <div className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
                            <span className="font-medium text-xs uppercase tracking-wide">Исп:</span> {item.specialist_name}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            <span style={getBadgeStyles(item.priority_color)} className="px-2 py-0.5 text-[10px] font-semibold rounded-full">{item.priority_name}</span>
                            <span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-[10px] font-semibold rounded-full">{item.category_name}</span>
                        </div>
                    </div>
                )}
                renderActionButtons={({ selectedRows, archiveSelected, restoreSelected, filters }) => (
                    <>
                        {filters.status !== RequestStatus.Archived ? (
                            <>
                                <button onClick={() => openModal('new', null)} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50" disabled={isGuest}>
                                    <DynamicIcon name="PlusIcon" className="w-4 h-4" />
                                    <span>Новая заявка</span>
                                </button>
                                <button
                                    onClick={() => api.exportRequestsCsv(filters)}
                                    className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-text-main dark:text-dark-text-main hover:bg-gray-50 dark:hover:bg-slate-600"
                                >
                                    <DynamicIcon name="ArrowDownTrayIcon" className="w-4 h-4" />
                                    <span>Экспорт CSV</span>
                                </button>
                                {selectedRows.size > 0 && !isGuest && (
                                    <button
                                        onClick={() => {
                                            setSelectedIdsForStatus(Array.from(selectedRows));
                                            setIsStatusModalOpen(true);
                                        }}
                                        className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-text-main dark:text-dark-text-main hover:bg-gray-50 dark:hover:bg-slate-600"
                                    >
                                        <DynamicIcon name="PencilIcon" className="w-4 h-4" />
                                        <span>Сменить статус</span>
                                    </button>
                                )}
                                {selectedRows.size > 0 && (
                                    <button onClick={archiveSelected} disabled={isGuest} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed">
                                        <DynamicIcon name="ArchiveBoxIcon" className="w-4 h-4" />
                                        <span>Архивировать</span>
                                    </button>
                                )}
                            </>
                        ) : (
                            <>
                                {selectedRows.size > 0 && (
                                    <button onClick={restoreSelected} disabled={isGuest} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap border border-gray-300 text-text-main hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                                        <DynamicIcon name="ArrowUturnLeftIcon" className="w-4 h-4" />
                                        <span>Восстановить</span>
                                    </button>
                                )}
                            </>
                        )}
                    </>
                )}
                renderFilters={({ filters, handleFilterChange, handleDateChange }) => (
                    <>
                        <td className="p-2 align-top"><StyledInput type="text" name="number" placeholder="Номер..." value={filters.number} onChange={handleFilterChange} /></td>
                        <td className="p-2 align-top"><StyledInput type="text" name="theme" placeholder="Тема..." value={filters.theme} onChange={handleFilterChange} /></td>
                        <td className="p-2 align-top"><StyledInput type="text" name="initiator" placeholder="Инициатор..." value={filters.initiator} onChange={handleFilterChange} /></td>
                        <td className="p-2 align-top hidden md:table-cell"><StyledSelect name="category" value={filters.category} onChange={handleFilterChange}><option value={FILTER_ALL}>Все категории</option>{directories.categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}</StyledSelect></td>
                        <td className="p-2 align-top"><StyledSelect name="priority" value={filters.priority} onChange={handleFilterChange}><option value={FILTER_ALL}>Все приоритеты</option>{directories.priorities.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}</StyledSelect></td>
                        <td className="p-2 align-top"><StyledSelect name="status" value={filters.status} onChange={handleFilterChange}><option value={FILTER_ALL}>Все статусы</option>{directories.statuses.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</StyledSelect></td>
                        <td className="p-2 align-top hidden lg:table-cell"><StyledSelect name="specialist" value={filters.specialist} onChange={handleFilterChange}><option value={FILTER_ALL}>Все специалисты</option>{directories.specialists.map(s => <option key={s.id} value={s.specialist_name}>{s.specialist_name}</option>)}</StyledSelect></td>
                        <td className="p-2 align-top min-w-[200px]">
                            <DatePickerInput startDate={filters.creationDateFrom} endDate={filters.creationDateTo} onChange={(dates: any) => handleDateChange('creationDate', dates)} placeholderText="Дата создания" isClearable selectsRange />
                        </td>
                        <td className="p-2 align-top min-w-[200px] hidden xl:table-cell">
                            <DatePickerInput startDate={filters.closingDateFrom} endDate={filters.closingDateTo} onChange={(dates: any) => handleDateChange('closingDate', dates)} placeholderText="Дата закрытия" isClearable selectsRange />
                        </td>
                    </>
                )}
            />

            {modalState.mode && (
                <ResourceFormModal<FormRequestItem>
                    isOpen={!!modalState.mode}
                    initialMode={modalState.mode}
                    itemData={modalState.currentItem}
                    newItemData={{
                        request_created_at: new Date(),
                        status_id: directories.statuses.find(s => s.name === RequestStatus.Open)?.id || ''
                    } as any}
                    onClose={closeModal}
                    onSave={handleSaveRequest as any}
                    onSaveSuccess={handleSaveSuccess}
                    onArchive={handleArchiveCurrentRequest}
                    onValuesChange={handleValuesChange}
                    titleConfig={{
                        view: `Заявка №${modalState.currentItem?.request_number}`,
                        viewSubtitle: modalState.currentItem?.request_theme,
                        edit: 'Редактирование заявки',
                        new: 'Создание новой заявки',
                    }}
                    userRole={userRole}
                    tabs={['details', 'files', 'consumables', 'history']}
                    historyConfig={{
                        history: requestHistory,
                        isLoading: isHistoryLoading
                    }}
                    renderExtraFooterActions={(item, mode) => {
                        if (mode === 'view' && item) {
                            return (
                                <button
                                    type="button"
                                    onClick={() => api.exportRequestPdf(item.id, item.request_number)}
                                    className="w-full justify-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-slate-600 rounded-md flex items-center hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <DynamicIcon name="DocumentArrowDownIcon" className="w-4 h-4 mr-2" />
                                    Скачать PDF
                                </button>
                            );
                        }
                        return null;
                    }}

                    consumablesConfig={consumablesConfig}

                    renderTabContent={(tabId) => {
                        if (tabId === 'files') {
                            const isNewMode = modalState.mode === 'new';

                            return (
                                <div className="space-y-4">
                                    {isNewMode ? (
                                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md text-sm text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 flex items-start">
                                            <DynamicIcon name="InformationCircleIcon" className="w-5 h-5 mr-2 flex-shrink-0" />
                                            <span>Пожалуйста, сначала <strong>сохраните заявку</strong>. После этого вы сможете прикрепить к ней необходимые файлы (скриншоты, документы).</span>
                                        </div>
                                    ) : (
                                        <>
                                            {!isGuest && (
                                                <div className="flex items-center justify-center w-full">
                                                    <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border-gray-300 dark:border-slate-600 transition-colors">
                                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                            <DynamicIcon name="UploadCloudIcon" className="w-8 h-8 mb-2 text-teal-custom" />
                                                            <p className="mb-2 text-sm text-text-main dark:text-dark-text-main"><span className="font-semibold">Нажмите для загрузки</span> или перетащите файл</p>
                                                            <p className="text-xs text-text-secondary dark:text-dark-text-secondary">PNG, JPG, PDF (до 5MB)</p>
                                                        </div>
                                                        <input id="file-upload" ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                                                    </label>
                                                </div>
                                            )}

                                            {modalAttachments.length > 0 ? (
                                                <div className="mt-4">
                                                    <h4 className="text-xs font-semibold text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider mb-2">Прикрепленные файлы ({modalAttachments.length})</h4>
                                                    <ul className="divide-y divide-gray-100 dark:divide-slate-700 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-100 dark:border-slate-700">
                                                        {modalAttachments.map(file => (
                                                            <li key={file.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-colors">
                                                                <a href={file.attachment_url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3 text-sm text-teal-custom hover:underline truncate mr-4">
                                                                    <div className="p-2 bg-white dark:bg-slate-700 rounded shadow-sm">
                                                                        <DynamicIcon name="PaperclipIcon" className="w-4 h-4 text-gray-500" />
                                                                    </div>
                                                                    <span className="truncate font-medium">{file.attachment_filename}</span>
                                                                </a>
                                                                {!isGuest && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setFileToDelete(file.id)}
                                                                        className="p-2 text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                                                        title="Удалить файл"
                                                                    >
                                                                        <DynamicIcon name="TrashIcon" className="w-5 h-5" />
                                                                    </button>
                                                                )}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ) : (
                                                <div className="text-center py-8">
                                                    <div className="inline-flex items-center justify-center p-3 bg-gray-100 dark:bg-slate-800 rounded-full mb-3">
                                                        <DynamicIcon name="PaperclipIcon" className="w-6 h-6 text-gray-400" />
                                                    </div>
                                                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">Нет прикрепленных файлов.</p>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            );
                        }
                        return null;
                    }}
                    renderDetailsForm={({ formData, handleChange, handleDateChange, mode }) => (
                        <RequestForm
                            formData={formData as FormRequestItem}
                            onChange={handleChange}
                            onDateChange={handleDateChange}
                            directories={directories}
                            mode={mode}
                        />
                    )}
                />
            )}

            <StatusChangeModal
                isOpen={isStatusModalOpen}
                onClose={() => setIsStatusModalOpen(false)}
                onConfirm={handleBulkStatusChange}
                statuses={directories.statuses.filter(s => s.name !== RequestStatus.Archived)}
                itemCount={selectedIdsForStatus.length}
            />

            <ConfirmModal
                isOpen={!!fileToDelete}
                onClose={() => setFileToDelete(null)}
                onConfirm={confirmDeleteFile}
                title="Удалить файл?"
                message="Вы уверены, что хотите безвозвратно удалить этот прикрепленный файл?"
                type="danger"
                confirmLabel="Удалить"
                isLoading={isDeletingFile}
            />
        </>
    );
};

export default RequestsPage;