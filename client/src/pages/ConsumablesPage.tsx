import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ConsumableItem, ConsumableStatus, SpecialistRole, DirectoryItem, Column, HistoryLogItem, PaginatedResponse } from '../types';
import * as api from '../services/api';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import DynamicIcon from '../components/icons';
import { getBadgeStyles, formatDateForApi, formatDateForDisplay } from '../utils/helpers';
import ResourceFormModal from '../components/ResourceFormModal';
import { useAuth } from '../contexts/AuthContext';
import DatePickerInput from '../components/DatePickerInput';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import { useToast } from '../contexts/ToastContext';
import ConsumableForm from '../components/forms/ConsumableForm';

const ConsumablesPage: React.FC = () => {
  const { specialist } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const userRole = specialist?.specialist_role || null;
  const layoutRef = React.useRef<ResourcePageLayoutRef>(null);
  const [modalState, setModalState] = React.useState<{
    mode: 'view' | 'edit' | 'new' | null;
    currentItem: ConsumableItem | null;
  }>({ mode: null, currentItem: null });

  // Check for Deep Linking (viewId in URL)
  React.useEffect(() => {
    const viewId = searchParams.get('viewId');
    if (viewId) {
        api.getConsumableById(viewId).then(consumable => {
            setModalState({ mode: 'view', currentItem: consumable });
        }).catch(err => {
            console.error("Consumable from URL not found", err);
            addToast("Расходник по ссылке не найден", "error");
        });
    }
  }, [searchParams]);

  const [directories, setDirectories] = React.useState<{
      types: DirectoryItem[];
      statuses: DirectoryItem[];
      locations: DirectoryItem[];
  }>({ types: [], statuses: [], locations: [] });
  const [history, setHistory] = React.useState<HistoryLogItem[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = React.useState(false);

  const isGuest = userRole === SpecialistRole.Guest;

  React.useEffect(() => {
    const fetchDependencies = async () => {
        const fetchedDirectories = await api.getDirectories();
        setDirectories({
            types: fetchedDirectories.consumableTypes,
            statuses: fetchedDirectories.consumableStatuses,
            locations: fetchedDirectories.locations,
        });
    };
    fetchDependencies();
  }, []);

  const fetchPageData = React.useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<ConsumableItem>> => {
    return api.getConsumables(page, pageSize, filters);
  }, []);

  React.useEffect(() => {
    if (modalState.mode === 'view' && modalState.currentItem) {
        setIsHistoryLoading(true);
        api.getHistoryForTarget(modalState.currentItem.id)
            .then(setHistory)
            .finally(() => setIsHistoryLoading(false));
    }
  }, [modalState.mode, modalState.currentItem]);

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
    layoutRef.current?.refreshData();
  };

  const handleSaveConsumable = async (formData: ConsumableItem) => {
    // Validation
    if (!formData.consumable_name?.trim()) {
        addToast('Введите наименование расходника', 'warning');
        return;
    }
    if (!formData.type_id) {
        addToast('Выберите тип расходника', 'warning');
        return;
    }
    if (formData.consumable_quantity < 0) {
        addToast('Количество не может быть отрицательным', 'warning');
        return;
    }

    try {
        let message = '';
        const currentUserId = specialist?.id || '';
        
        if (modalState.mode === 'new') {
            const newConsumableData: Omit<ConsumableItem, 'id' | 'consumable_status' | 'consumable_status_color' | 'type_color' | 'location_color' | 'type_name' | 'location_name'> = {
                consumable_name: formData.consumable_name,
                type_id: formData.type_id,
                consumable_quantity: Number(formData.consumable_quantity),
                consumable_unit: formData.consumable_unit,
                consumable_min_stock: Number(formData.consumable_min_stock),
                location_id: formData.location_id,
                consumable_last_update_at: formatDateForApi(new Date(), false) || '',
            };
            await api.createConsumable(newConsumableData as any, currentUserId);
            message = 'Расходник успешно создан!';
        } else {
            const updatedData: Partial<ConsumableItem> & { id: string } = {
                id: formData.id,
                consumable_name: formData.consumable_name,
                type_id: formData.type_id,
                consumable_quantity: Number(formData.consumable_quantity),
                consumable_unit: formData.consumable_unit,
                consumable_min_stock: Number(formData.consumable_min_stock),
                location_id: formData.location_id,
                consumable_last_update_at: formatDateForApi(new Date(), false),
            };
            await api.updateConsumable(updatedData, currentUserId);
            message = 'Расходник успешно обновлен!';
        }
        addToast(message, 'success');
        handleSaveSuccess();
    } catch (error: any) {
        console.warn("Validation warning during consumable save:", error.message);
        throw error;
    }
  };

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
          view: item => setModalState({ mode: 'view', currentItem: item }),
          edit: item => setModalState({ mode: 'edit', currentItem: item }),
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
                    <span className="flex items-center gap-1"><DynamicIcon name="MapPinIcon" className="w-3 h-3"/> {item.location_name}</span>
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
                <button onClick={() => setModalState({ mode: 'new', currentItem: null })} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50" disabled={isGuest}>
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
                        addToast('Расходник успешно архивирован!', 'success');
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