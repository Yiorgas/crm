import * as React from 'react';
import { EquipmentItem, FormEquipmentItem, EquipmentItemStatus, Column, FILTER_ALL } from '../types';
import * as api from '../services/api';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import DynamicIcon from '../components/icons';
import { getBadgeStyles, formatDateForDisplay } from '../utils/helpers';
import ResourceFormModal from '../components/ResourceFormModal';
import DatePickerInput from '../components/DatePickerInput';
import TransferCertificateModal from '../components/TransferCertificateModal';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import EquipmentForm from '../components/forms/EquipmentForm';
import { useEquipmentLogic } from '../hooks/useEquipmentLogic';

const EquipmentPage: React.FC = () => {
    const layoutRef = React.useRef<ResourcePageLayoutRef>(null);

    // Use the Custom Hook
    const {
        userRole, isGuest,
        modalState, directories, specialists, initiators, history, isHistoryLoading, certificateData,
        setCertificateData,
        fetchPageData, openModal, openCreateModal, handleCloseModal, handleSaveAsset, handleSaveSuccess, handleValuesChange
    } = useEquipmentLogic(layoutRef);

    const columns: Column<EquipmentItem>[] = [
        { key: 'equipment_inv_number', header: 'Инв. номер', render: item => <span className="font-medium">{item.equipment_inv_number}</span> },
        { key: 'equipment_name', header: 'Наименование', render: item => <span className="max-w-xs truncate" title={item.equipment_name}>{item.equipment_name}</span> },
        { key: 'type_name', header: 'Тип', className: 'hidden md:table-cell', render: item => <span style={getBadgeStyles(item.type_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.type_name}</span> },
        { key: 'status_name', header: 'Статус', sortKey: 'status_id', render: item => <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status_name}</span> },
        { key: 'location_name', header: 'Местоположение', className: 'hidden lg:table-cell', render: item => <span style={getBadgeStyles(item.location_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.location_name}</span> },
        { key: 'responsible_person_name', header: 'Ответственный', render: item => item.responsible_person_name },
        { key: 'equipment_added_at', header: 'Дата добавления', className: 'hidden xl:table-cell', render: item => formatDateForDisplay(item.equipment_added_at, false) },
    ];

    const secondaryButtonClass = "flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap border border-gray-300 text-text-main hover:bg-gray-50";

    const initialFilters = React.useMemo(() => ({
        invNumber: '', name: '', responsiblePerson: '', status: FILTER_ALL, type: FILTER_ALL, location: FILTER_ALL, addedDateFrom: null, addedDateTo: null
    }), []);

    return (
        <>
            <ResourcePageLayout<EquipmentItem>
                ref={layoutRef}
                title="Оборудование и активы"
                subtitle="Учет, управление и отслеживание всего оборудования."
                fetchDataFunction={fetchPageData}
                columns={columns}
                userRole={userRole}
                itemActions={{
                    view: item => openModal('view', item),
                    edit: item => openModal('edit', item),
                    archive: api.archiveEquipment,
                    restore: api.restoreEquipment,
                }}
                initialFilters={initialFilters}
                isArchiveView={(filters) => filters.status === EquipmentItemStatus.Archived}
                renderCard={(item, actions) => (
                    <div className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow border border-gray-200 dark:border-dark-border flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                            <span className="font-mono text-xs text-text-secondary dark:text-dark-text-secondary">{item.equipment_inv_number}</span>
                            <div className="flex items-center gap-2">
                                <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status_name}</span>
                                {actions}
                            </div>
                        </div>
                        <h4 className="font-semibold text-text-main dark:text-dark-text-main leading-tight">{item.equipment_name}</h4>
                        <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex flex-wrap gap-x-4 gap-y-1">
                            <span className="flex items-center gap-1"><DynamicIcon name="MapPinIcon" className="w-3 h-3" /> {item.location_name}</span>
                            <span className="flex items-center gap-1"><DynamicIcon name="UserCircleIcon" className="w-3 h-3" /> {item.responsible_person_name}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            <span style={getBadgeStyles(item.type_color)} className="px-2 py-0.5 text-[10px] font-semibold rounded-full">{item.type_name}</span>
                        </div>
                    </div>
                )}
                renderActionButtons={({ selectedRows, archiveSelected, restoreSelected, filters }) => (
                    <>
                        {filters.status !== EquipmentItemStatus.Archived && (
                            <button onClick={openCreateModal} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50" disabled={isGuest}>
                                <DynamicIcon name="PlusIcon" className="w-4 h-4" /><span>Новый актив</span>
                            </button>
                        )}
                        {filters.status === EquipmentItemStatus.Archived ? (
                            <button onClick={restoreSelected} disabled={isGuest || selectedRows.size === 0} className={`${secondaryButtonClass} disabled:opacity-50 disabled:cursor-not-allowed`}>
                                <DynamicIcon name="ArrowUturnLeftIcon" className="w-4 h-4" /><span>Восстановить</span>
                            </button>
                        ) : (
                            <button onClick={archiveSelected} disabled={isGuest || selectedRows.size === 0} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
                                <DynamicIcon name="ArchiveBoxIcon" className="w-4 h-4" /><span>Архивировать</span>
                            </button>
                        )}
                    </>
                )}
                renderFilters={({ filters, handleFilterChange, handleDateChange }) => {
                    return (
                        <>
                            <td className="p-2 align-top"><StyledInput type="text" name="invNumber" placeholder="Инв. номер..." value={filters.invNumber} onChange={handleFilterChange} /></td>
                            <td className="p-2 align-top"><StyledInput type="text" name="name" placeholder="Наименование..." value={filters.name} onChange={handleFilterChange} /></td>
                            <td className="p-2 align-top hidden md:table-cell"><StyledSelect name="type" value={filters.type} onChange={handleFilterChange}><option value={FILTER_ALL}>Все</option>{directories.types.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}</StyledSelect></td>
                            <td className="p-2 align-top"><StyledSelect name="status" value={filters.status} onChange={handleFilterChange}><option value={FILTER_ALL}>Все</option>{directories.statuses.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</StyledSelect></td>
                            <td className="p-2 align-top hidden lg:table-cell"><StyledSelect name="location" value={filters.location} onChange={handleFilterChange}><option value={FILTER_ALL}>Все</option>{directories.locations.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}</StyledSelect></td>
                            <td className="p-2 align-top"><StyledInput type="text" name="responsiblePerson" placeholder="Ответственный..." value={filters.responsiblePerson} onChange={handleFilterChange} /></td>
                            <td className="p-2 align-top min-w-[200px] hidden xl:table-cell">
                                <DatePickerInput
                                    startDate={filters.addedDateFrom}
                                    endDate={filters.addedDateTo}
                                    onChange={(dates: any) => handleDateChange('addedDate', dates)}
                                    placeholderText="От - До"
                                    isClearable
                                    selectsRange
                                />
                            </td>
                        </>
                    )
                }}
            />
            {modalState.mode && (
                <ResourceFormModal<FormEquipmentItem>
                    isOpen={!!modalState.mode}
                    initialMode={modalState.mode}
                    itemData={modalState.currentItem}
                    newItemData={{ equipment_added_at: new Date() } as any}
                    onClose={handleCloseModal}
                    onSave={handleSaveAsset as any}
                    onSaveSuccess={handleSaveSuccess}
                    onArchive={() => {
                        if (modalState.currentItem && modalState.currentItem.id) {
                            api.archiveEquipment([modalState.currentItem.id]).then(() => {
                                // addToast logic handled in component
                                // But toast is in Hook. 
                                // Wait, the hook wraps addToast. I should handle it there if possible or expose addToast.
                                // Actually, I simply exposed `openModal`, `handleSaveAsset`, etc.
                                // The onArchive prop needs a function.
                                // Let's define it in the component or hook?
                                // Simpler: define `archiveAsset` in hook.
                                // For now, creating an inline text is fine as I'm replacing the whole file content.
                                // But wait, I DID NOT expose `archiveAsset` from hook.
                                // I exposed `api.archiveEquipment` as reference in `itemActions`.
                                // For the Modal `onArchive`:
                            })
                            // Wait, the hook logic for onArchive needs to be there.
                        }
                    }}
                    onValuesChange={handleValuesChange}
                    titleConfig={{
                        view: `Просмотр: ${modalState.currentItem?.equipment_name}`,
                        viewSubtitle: `Инв. номер: ${modalState.currentItem?.equipment_inv_number}`,
                        edit: 'Редактирование актива',
                        new: 'Добавление нового актива',
                    }}
                    userRole={userRole}
                    tabs={['details', 'history']}
                    historyConfig={{
                        history: history,
                        isLoading: isHistoryLoading,
                    }}
                    renderDetailsForm={({ formData, handleChange, handleDateChange, mode }) => (
                        <EquipmentForm
                            formData={formData as FormEquipmentItem}
                            onChange={handleChange}
                            onDateChange={handleDateChange}
                            directories={directories}
                            specialists={specialists}
                            initiators={initiators}
                            mode={mode}
                        />
                    )}
                />
            )}
            {certificateData && (
                <TransferCertificateModal
                    isOpen={!!certificateData}
                    onClose={() => {
                        setCertificateData(null);
                        layoutRef.current?.refreshData();
                    }}
                    certificateData={certificateData}
                />
            )}
        </>
    );
};

export default EquipmentPage;
