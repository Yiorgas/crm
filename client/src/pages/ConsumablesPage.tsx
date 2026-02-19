import * as React from 'react';
import { ConsumableItem, ConsumableStatus, Column, PaginatedResponse } from '../types';
import * as api from '../services/api';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import DynamicIcon from '../components/icons';
import { getBadgeStyles, formatDateForDisplay } from '../utils/helpers';
import ResourceFormModal from '../components/ResourceFormModal';
import DatePickerInput from '../components/DatePickerInput';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import ConsumableForm from '../components/forms/ConsumableForm';
import { useConsumablesLogic } from '../hooks/useConsumablesLogic';

const ConsumablesPage: React.FC = () => {
  const layoutRef = React.useRef<ResourcePageLayoutRef>(null);

  const {
    userRole, isGuest,
    modalState, directories, history, isHistoryLoading,
    fetchPageData, openModal, openCreateModal,
    handleCloseModal, handleSaveSuccess, handleSaveConsumable
  } = useConsumablesLogic(layoutRef);

  const columns: Column<ConsumableItem>[] = [
    { key: 'consumable_name', header: 'Наименование', render: item => <span className="font-medium">{item.consumable_name}</span> },
    { key: 'type_name', header: 'Тип', className: 'hidden md:table-cell', render: item => <span style={getBadgeStyles(item.type_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.type_name}</span> },
    { key: 'consumable_quantity', header: 'Количество', render: item => item.consumable_quantity },
    { key: 'consumable_unit', header: 'Ед. изм.', className: 'hidden lg:table-cell', render: item => item.consumable_unit },
    { key: 'consumable_min_stock', header: 'Мин. остаток', className: 'hidden lg:table-cell', render: item => item.consumable_min_stock },
    { key: 'consumable_status', header: 'Статус', render: item => <span style={getBadgeStyles(item.consumable_status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.consumable_status}</span> },
    { key: 'location_name', header: 'Местоположение', render: item => <span style={getBadgeStyles(item.location_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.location_name}</span> },
    { key: 'consumable_last_update_at', header: 'Обновлено', className: 'hidden xl:table-cell', render: item => formatDateForDisplay(item.consumable_last_update_at, false) },
  ];

  const secondaryButtonClass = "flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap border border-gray-300 text-text-main hover:bg-gray-50";

  const initialFilters = React.useMemo(() => ({ name: '', type: 'Все', quantity: '', unit: 'Все', minStock: '', status: 'Все', location: 'Все', lastUpdateFrom: null, lastUpdateTo: null }), []);

  return (
    <>
      <ResourcePageLayout<ConsumableItem>
        ref={layoutRef}
        title="Расходные материалы"
        subtitle="Учет и управление расходными материалами."
        fetchDataFunction={fetchPageData}
        columns={columns}
        userRole={userRole}
        itemActions={{
          view: item => openModal('view', item),
          edit: item => openModal('edit', item),
          archive: api.archiveConsumables,
          restore: api.restoreConsumables,
        }}
        initialFilters={initialFilters}
        isArchiveView={(filters) => filters.status === ConsumableStatus.Archived}
        renderCard={(item, actions) => (
          <div className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow border border-gray-200 dark:border-dark-border flex flex-col gap-2">
            <div className="flex justify-between items-start">
              <span className="font-semibold text-text-main dark:text-dark-text-main leading-tight">{item.consumable_name}</span>
              <div className="flex items-center gap-2">
                {actions}
              </div>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span style={getBadgeStyles(item.consumable_status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.consumable_status}</span>
              <span className="text-sm font-bold text-text-main dark:text-dark-text-main">{item.consumable_quantity} {item.consumable_unit}</span>
            </div>
            <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex flex-wrap gap-x-4 gap-y-1 mt-1">
              <span className="flex items-center gap-1"><DynamicIcon name="MapPinIcon" className="w-3 h-3" /> {item.location_name}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span style={getBadgeStyles(item.type_color)} className="px-2 py-0.5 text-[10px] font-semibold rounded-full">{item.type_name}</span>
            </div>
          </div>
        )}
        renderActionButtons={({ selectedRows, archiveSelected, restoreSelected, filters }) => (
          <>
            {filters.status !== ConsumableStatus.Archived ? (
              <>
                <button onClick={openCreateModal} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50" disabled={isGuest}>
                  <DynamicIcon name="PlusIcon" className="w-4 h-4" />
                  <span>Новый расходник</span>
                </button>
                <button onClick={archiveSelected} disabled={isGuest || selectedRows.size === 0} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
                  <DynamicIcon name="ArchiveBoxIcon" className="w-4 h-4" />
                  <span>Архивировать</span>
                </button>
              </>
            ) : (
              <button onClick={restoreSelected} disabled={isGuest || selectedRows.size === 0} className={`${secondaryButtonClass} disabled:opacity-50 disabled:cursor-not-allowed`}>
                <DynamicIcon name="ArrowUturnLeftIcon" className="w-4 h-4" />
                <span>Восстановить</span>
              </button>
            )}
          </>
        )}
        renderFilters={({ filters, handleFilterChange, handleDateChange }) => {
          const units = ['Все', 'шт.', 'пачка', 'упаковка', 'комплект', 'рулон'];
          return (
            <>
              <td className="p-2 align-top"><StyledInput type="text" name="name" placeholder="Наименование..." value={filters.name} onChange={handleFilterChange} /></td>
              <td className="p-2 align-top hidden md:table-cell"><StyledSelect name="type" value={filters.type} onChange={handleFilterChange}><option value="Все">Все</option>{directories.types.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}</StyledSelect></td>
              <td className="p-2 align-top"><StyledInput type="text" name="quantity" placeholder="Кол-во..." value={filters.quantity} onChange={handleFilterChange} /></td>
              <td className="p-2 align-top hidden lg:table-cell"><StyledSelect name="unit" value={filters.unit} onChange={handleFilterChange}>{units.map(u => <option key={u} value={u}>{u}</option>)}</StyledSelect></td>
              <td className="p-2 align-top hidden lg:table-cell"><StyledInput type="text" name="minStock" placeholder="Мин..." value={filters.minStock} onChange={handleFilterChange} /></td>
              <td className="p-2 align-top"><StyledSelect name="status" value={filters.status} onChange={handleFilterChange}><option value="Все">Все</option>{directories.statuses.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</StyledSelect></td>
              <td className="p-2 align-top"><StyledSelect name="location" value={filters.location} onChange={handleFilterChange}><option value="Все">Все</option>{directories.locations.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}</StyledSelect></td>
              <td className="p-2 align-top min-w-[200px] hidden xl:table-cell">
                <DatePickerInput
                  startDate={filters.lastUpdateFrom}
                  endDate={filters.lastUpdateTo}
                  onChange={(dates: any) => handleDateChange('lastUpdate', dates)}
                  placeholderText="От - До"
                  isClearable
                  selectsRange
                />
              </td>
            </>
          );
        }}
      />
      {modalState.mode && (
        <ResourceFormModal<ConsumableItem>
          isOpen={!!modalState.mode}
          initialMode={modalState.mode}
          itemData={modalState.currentItem}
          onClose={handleCloseModal}
          onSave={(formData) => handleSaveConsumable(formData)}
          onSaveSuccess={handleSaveSuccess}
          onArchive={() => {
            if (modalState.currentItem) {
              api.archiveConsumables([modalState.currentItem.id]).then(() => {
                handleSaveSuccess();
              });
            }
          }}
          titleConfig={{
            view: `Просмотр: ${modalState.currentItem?.consumable_name}`,
            edit: 'Редактирование расходника',
            new: 'Создание нового расходника',
          }}
          userRole={userRole}
          tabs={['details', 'history']}
          historyConfig={{
            history: history,
            isLoading: isHistoryLoading,
          }}
          renderDetailsForm={({ formData, handleChange, mode }) => (
            <ConsumableForm
              formData={formData}
              onChange={handleChange}
              directories={directories}
              mode={mode}
            />
          )}
        />
      )}
    </>
  );
};

export default ConsumablesPage;