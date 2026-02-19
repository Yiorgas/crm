import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { InitiatorItem, SpecialistRole, Column, EquipmentItem, DetailedRequestItem, PaginatedResponse } from '../types';
import * as api from '../services/api';
import { syncFromAd } from '../services/api/active-directory.api';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import DynamicIcon from '../components/icons';
import ResourceFormModal from '../components/ResourceFormModal';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { getBadgeStyles } from '../utils/helpers';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import InitiatorForm from '../components/forms/InitiatorForm';
import { format } from 'date-fns';
import ru from 'date-fns/locale/ru';

const InitiatorsPage: React.FC = () => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const navigate = useNavigate();

    const userRole = specialist?.specialist_role || null;
    const layoutRef = React.useRef<ResourcePageLayoutRef>(null);
    const [searchParams, setSearchParams] = useSearchParams();

    const [modalState, setModalState] = React.useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: InitiatorItem | null;
    }>({ mode: null, currentItem: null });

    // Check for Deep Linking (viewId in URL)
    React.useEffect(() => {
        const viewId = searchParams.get('viewId');
        if (viewId) {
            api.getInitiatorById(viewId).then(initiator => {
                setModalState({ mode: 'view', currentItem: initiator });
            }).catch(err => {
                console.error("Initiator from URL not found", err);
                addToast("Инициатор по ссылке не найден", "error");
            });
        }
    }, [searchParams]);

    const [assignedEquipment, setAssignedEquipment] = React.useState<EquipmentItem[]>([]);
    const [requestHistory, setRequestHistory] = React.useState<DetailedRequestItem[]>([]);
    const [isLoadingRelated, setIsLoadingRelated] = React.useState(false);
    const [isSyncing, setIsSyncing] = React.useState(false);


    const isGuest = userRole === SpecialistRole.Guest;

    const fetchPageData = React.useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<InitiatorItem>> => {
        return api.getInitiators(page, pageSize, filters);
    }, []);

    React.useEffect(() => {
        if (modalState.mode === 'view' && modalState.currentItem) {
            setIsLoadingRelated(true);
            Promise.all([
                api.getEquipmentForInitiator(modalState.currentItem.id),
                api.getRequestsForInitiator(modalState.currentItem.id)
            ]).then(([equipment, requests]) => {
                setAssignedEquipment(equipment);
                // Sort requests by date desc
                const sortedRequests = requests.sort((a, b) => new Date(b.request_created_at).getTime() - new Date(a.request_created_at).getTime());
                setRequestHistory(sortedRequests);
            }).finally(() => {
                setIsLoadingRelated(false);
            });
        }
    }, [modalState.mode, modalState.currentItem]);


    const handleCloseModal = () => {
        setModalState({ mode: null, currentItem: null });
    };

    const handleSaveSuccess = () => {
        handleCloseModal();
        layoutRef.current?.refreshData();
    };

    const handleSaveInitiator = async (formData: InitiatorItem) => {
        try {
            if (modalState.mode === 'new') {
                await api.createInitiator(formData);
                addToast('Инициатор создан', 'success');
            } else {
                await api.updateInitiator({ id: modalState.currentItem!.id, ...formData });
                addToast('Инициатор обновлен', 'success');
            }
        } catch (error: any) {
            console.warn("Validation warning during initiator save:", error.message);
            addToast(error.message || 'Ошибка сохранения', 'error');
            throw error;
        }
    };

    const handleAdSync = async () => {
        setIsSyncing(true);
        try {
            const result = await syncFromAd();
            addToast(`Синхронизация завершена: создано ${result.created}, обновлено ${result.updated}`, 'success');
            layoutRef.current?.refreshData();
        } catch (err: any) {
            addToast(err.message || 'Ошибка синхронизации с AD', 'error');
        } finally {
            setIsSyncing(false);
        }
    };


    const columns: Column<InitiatorItem>[] = [
        { key: 'initiator_name', header: 'ФИО', render: item => <span className="font-medium">{item.initiator_name}</span> },
        { key: 'initiator_email', header: 'Email', render: item => item.initiator_email },
        { key: 'initiator_phone', header: 'Телефон', className: 'hidden lg:table-cell', render: item => item.initiator_phone || '—' },
        { key: 'initiator_department', header: 'Отдел', className: 'hidden md:table-cell', render: item => item.initiator_department || '—' },
        { key: 'initiator_position', header: 'Должность', render: item => item.initiator_position || '—' },
        { key: 'initiator_city', header: 'Город', className: 'hidden xl:table-cell', render: item => item.initiator_city || '—' },
        {
            key: 'initiator_location', header: 'Местоположение', className: 'hidden xl:table-cell', render: item => item.initiator_location ? (
                <span className="px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-full border border-blue-100 dark:border-blue-800/50">
                    {item.initiator_location}
                </span>
            ) : '—'
        },
    ];

    const secondaryButtonClass = "flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap border border-gray-300 text-text-main hover:bg-gray-50";

    return (
        <>
            <ResourcePageLayout<InitiatorItem>
                ref={layoutRef}
                title="Управление инициаторами"
                subtitle="Просмотр, создание и управление записями инициаторов."
                fetchDataFunction={fetchPageData}
                columns={columns}
                userRole={userRole}
                itemActions={{
                    view: item => setModalState({ mode: 'view', currentItem: item }),
                    edit: item => setModalState({ mode: 'edit', currentItem: item }),
                    archive: async (ids) => {
                        await api.archiveInitiators(ids);
                        addToast('Инициатор(ы) архивирован(ы)', 'success');
                    },
                    restore: async (ids) => {
                        await api.restoreInitiators(ids);
                        addToast('Инициатор(ы) восстановлен(ы)', 'success');
                    },
                }}
                initialFilters={{ initiator_name: '', initiator_email: '', initiator_department: '', initiator_position: '', initiator_location: '', is_archived: 'false' }}
                isArchiveView={(filters) => filters.is_archived === 'true'}
                renderCard={(item, actions) => (
                    <div className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow border border-gray-200 dark:border-dark-border flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-text-main dark:text-dark-text-main">{item.initiator_name}</span>
                            </div>
                            {actions}
                        </div>
                        <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex flex-col gap-1">
                            <span className="flex items-center gap-2"><DynamicIcon name="UserCircleIcon" className="w-3 h-3" /> {item.initiator_position}</span>
                            <span className="flex items-center gap-2"><DynamicIcon name="FolderOpenIcon" className="w-3 h-3" /> {item.initiator_department}</span>
                            {item.initiator_location && <span className="flex items-center gap-2"><DynamicIcon name="MapPinIcon" className="w-3 h-3" /> {item.initiator_location}</span>}
                            <span className="flex items-center gap-2 text-xs opacity-75 truncate">{item.initiator_email}</span>
                        </div>
                    </div>
                )}
                renderActionButtons={({ selectedRows, archiveSelected, restoreSelected, filters }) => (
                    <>
                        <button onClick={() => setModalState({ mode: 'new', currentItem: null })} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50" disabled={isGuest}>
                            <DynamicIcon name="UserPlusIcon" className="w-4 h-4" /><span>Новый инициатор</span>
                        </button>
                        <button onClick={handleAdSync} className={`${secondaryButtonClass} disabled:opacity-50`} disabled={isGuest || isSyncing}>
                            <DynamicIcon name="ArrowsRightLeftIcon" className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                            <span>{isSyncing ? 'Синхронизация...' : 'Обновить из AD'}</span>
                        </button>
                        {filters.is_archived === 'true' ? (
                            <button onClick={restoreSelected} disabled={isGuest || selectedRows.size === 0} className={`${secondaryButtonClass} disabled:opacity-50`}>
                                <DynamicIcon name="ArrowUturnLeftIcon" className="w-4 h-4" /><span>Восстановить</span>
                            </button>
                        ) : (
                            <button onClick={archiveSelected} disabled={isGuest || selectedRows.size === 0} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-red-600 text-white hover:bg-red-700 disabled:opacity-50">
                                <DynamicIcon name="ArchiveBoxIcon" className="w-4 h-4" /><span>Архивировать</span>
                            </button>
                        )}
                    </>
                )}
                renderFilters={({ filters, handleFilterChange }) => {
                    return (
                        <>
                            <td><StyledInput type="text" name="initiator_name" placeholder="ФИО..." value={filters.initiator_name} onChange={handleFilterChange} /></td>
                            <td><StyledInput type="text" name="initiator_email" placeholder="Email..." value={filters.initiator_email} onChange={handleFilterChange} /></td>
                            <td className="hidden lg:table-cell">{/* No filter for phone */}</td>
                            <td className="hidden md:table-cell"><StyledInput type="text" name="initiator_department" placeholder="Отдел..." value={filters.initiator_department} onChange={handleFilterChange} /></td>
                            <td><StyledInput type="text" name="initiator_position" placeholder="Должность..." value={filters.initiator_position} onChange={handleFilterChange} /></td>
                            <td className="hidden xl:table-cell"><StyledInput type="text" name="initiator_location" placeholder="Локация..." value={filters.initiator_location} onChange={handleFilterChange} /></td>
                            <td className="hidden xl:table-cell">
                                <StyledSelect name="is_archived" value={filters.is_archived} onChange={handleFilterChange}>
                                    <option value="false">Активные</option>
                                    <option value="true">Архивные</option>
                                </StyledSelect>
                            </td>
                        </>
                    )
                }}
            />

            {modalState.mode && (
                <ResourceFormModal<InitiatorItem>
                    isOpen={!!modalState.mode}
                    initialMode={modalState.mode}
                    itemData={modalState.currentItem}
                    onClose={handleCloseModal}
                    onSave={(formData) => handleSaveInitiator(formData)}
                    onSaveSuccess={handleSaveSuccess}
                    onArchive={() => {
                        if (modalState.currentItem) {
                            api.archiveInitiators([modalState.currentItem.id]).then(() => {
                                addToast('Инициатор архивирован', 'success');
                                handleSaveSuccess();
                            });
                        }
                    }}
                    titleConfig={{
                        view: `Просмотр: ${modalState.currentItem?.initiator_name}`,
                        edit: 'Редактирование инициатора',
                        new: 'Новый инициатор'
                    }}
                    userRole={userRole}
                    tabs={['details', 'equipment', 'requests']}
                    renderDetailsForm={({ formData, handleChange, mode }) => (
                        <InitiatorForm formData={formData} onChange={handleChange} mode={mode} />
                    )}
                    renderTabContent={(tabId) => {
                        if (isLoadingRelated) return <div className="text-center py-4"><DynamicIcon name="CogIcon" className="w-6 h-6 animate-spin mx-auto text-gray-400" /></div>;

                        if (tabId === 'equipment') {
                            return assignedEquipment.length > 0 ? (
                                <div className="space-y-4">
                                    {assignedEquipment.map(eq => (
                                        <div key={eq.id} className="flex space-x-3 group py-1">
                                            <div className="flex-shrink-0 pt-1">
                                                <DynamicIcon name="EquipmentIcon" className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                                            </div>
                                            <div className="flex-grow">
                                                <p className="text-sm font-semibold text-text-main dark:text-dark-text-main">
                                                    {eq.equipment_name}
                                                </p>
                                                <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex items-center gap-2 mt-0.5">
                                                    <span className="font-mono text-xs bg-gray-100 dark:bg-slate-700 px-1.5 rounded text-gray-600 dark:text-slate-300">
                                                        {eq.equipment_inv_number}
                                                    </span>
                                                    <span className="text-gray-300 dark:text-gray-600">•</span>
                                                    <span style={getBadgeStyles(eq.status_color)} className="px-1.5 py-0.5 text-xs font-semibold rounded-full">
                                                        {eq.status_name}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <p className="text-xs text-gray-400 dark:text-slate-500">
                                                        Добавлено: {format(new Date(eq.equipment_added_at), 'd MMM yyyy', { locale: ru })}
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/equipment?viewId=${eq.id}`)}
                                                        className="text-xs text-teal-custom hover:underline flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        Перейти к активу <DynamicIcon name="ArrowUturnLeftIcon" className="w-3 h-3 ml-1 transform rotate-180" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : <p className="text-center text-sm text-text-secondary dark:text-dark-text-secondary py-4">Нет закрепленного оборудования.</p>
                        }

                        if (tabId === 'requests') {
                            return requestHistory.length > 0 ? (
                                <div className="space-y-4">
                                    {requestHistory.map(req => (
                                        <div key={req.id} className="flex space-x-3 group py-1">
                                            <div className="flex-shrink-0 pt-1">
                                                <DynamicIcon name="ClipboardListIcon" className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                                            </div>
                                            <div className="flex-grow">
                                                <p className="text-sm font-semibold text-text-main dark:text-dark-text-main">
                                                    {req.request_theme}
                                                </p>
                                                <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex items-center gap-2 mt-0.5">
                                                    <span className="font-mono text-xs">{req.request_number}</span>
                                                    <span className="text-gray-300 dark:text-gray-600">•</span>
                                                    <span style={getBadgeStyles(req.status_color)} className="px-1.5 py-0.5 text-xs font-semibold rounded-full">
                                                        {req.status_name}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <p className="text-xs text-gray-400 dark:text-slate-500">
                                                        {format(new Date(req.request_created_at), 'd MMMM yyyy, HH:mm', { locale: ru })}
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/requests?viewId=${req.id}`)}
                                                        className="text-xs text-teal-custom hover:underline flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        Перейти к заявке <DynamicIcon name="ArrowUturnLeftIcon" className="w-3 h-3 ml-1 transform rotate-180" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : <p className="text-center text-sm text-text-secondary dark:text-dark-text-secondary py-4">Нет заявок от этого инициатора.</p>
                        }
                        return null;
                    }}
                />
            )}
        </>
    );
};

export default InitiatorsPage;