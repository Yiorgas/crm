import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import DynamicIcon from './icons';
import Dropdown, { DropdownItem } from './Dropdown';
import { SpecialistRole, Column, PaginatedResponse } from '../types';
import TableSkeletonLoader from './TableSkeletonLoader';
import { parseDate, deserializeParamsToFilters, serializeFiltersToParams } from '../utils/helpers';
import { useDebounce } from '../utils/hooks';
import Drawer from './Drawer';
import EmptyState from './EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmModal from './ConfirmModal';

type DataItem = { id: string; [key: string]: any };

interface ResourcePageLayoutProps<T extends DataItem> {
  title: string;
  subtitle: string;
  fetchDataFunction: (page: number, pageSize: number, filters: Record<string, any>) => Promise<PaginatedResponse<T>>;
  columns: Column<T>[];
  userRole: SpecialistRole | null;
  itemActions: {
    view: (item: T) => void;
    edit?: (item: T) => void;
    archive: (ids: string[]) => Promise<any>;
    restore: (ids: string[]) => Promise<any>;
    delete?: (id: string) => Promise<any>; // New optional delete action
  };
  initialFilters: Record<string, any>;
  renderActionButtons: (actions: {
    selectedRows: Set<string>;
    archiveSelected: () => void;
    restoreSelected: () => void;
    refreshData: () => void;
    filters: Record<string, any>;
  }) => React.ReactNode;
  renderFilters: (params: {
    filters: Record<string, any>;
    handleFilterChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    handleDateChange: (name: string, dates: [Date | null, Date | null] | null) => void;
  }) => React.ReactNode;
  isArchiveView?: (filters: Record<string, any>) => boolean;
  showCheckboxes?: boolean;
  renderCard?: (item: T, actions: React.ReactNode) => React.ReactNode;
}

export interface ResourcePageLayoutRef {
  refreshData: () => void;
}

function ResourcePageLayoutInner<T extends DataItem>(
  props: ResourcePageLayoutProps<T>,
  ref: React.Ref<ResourcePageLayoutRef>
) {
  const {
    title,
    subtitle,
    fetchDataFunction,
    columns,
    userRole,
    itemActions,
    initialFilters,
    renderActionButtons,
    renderFilters,
    isArchiveView,
    showCheckboxes = true,
    renderCard,
  } = props;

  const { compactMode } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize filters from URL if available, else use initialFilters
  const [filters, setFilters] = React.useState(() => {
      // If search params exist, try to deserialize them into filter state
      if (Array.from(searchParams.keys()).length > 0) {
          return deserializeParamsToFilters(searchParams, initialFilters);
      }
      return initialFilters;
  });

  // Sync filters state with searchParams from URL (for external navigation/search)
  const initialFiltersRef = React.useRef(initialFilters);
  
  React.useEffect(() => {
      if (searchParams.size > 0) {
          const newFilters = deserializeParamsToFilters(searchParams, initialFiltersRef.current);
          setFilters(prev => {
              // Simple string comparison to avoid loops
              if (JSON.stringify(newFilters) !== JSON.stringify(prev)) {
                  return newFilters;
              }
              return prev;
          });
      }
  }, [searchParams]);

  // Sync URL with debounced filters
  const debouncedFilters = useDebounce(filters, 500);

  React.useEffect(() => {
      const params = serializeFiltersToParams(debouncedFilters);
      if (params.toString() !== searchParams.toString()) {
          setSearchParams(params, { replace: true });
      }
  }, [debouncedFilters]);

  const [data, setData] = React.useState<T[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedRows, setSelectedRows] = React.useState<Set<string>>(new Set());
  
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(compactMode ? 20 : 15); // Show more items in compact mode
  const [totalCount, setTotalCount] = React.useState(0);
  const [sortConfig, setSortConfig] = React.useState<{ key: keyof T | string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = React.useState(false);

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = React.useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    type: 'danger' | 'warning' | 'info';
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: '',
    type: 'info',
    onConfirm: async () => {},
  });
  const [isActionProcessing, setIsActionProcessing] = React.useState(false);

  const isGuest = userRole === SpecialistRole.Guest;

  // Adjust page size when compact mode changes
  React.useEffect(() => {
      setPageSize(compactMode ? 20 : 15);
  }, [compactMode]);

  const fetchData = React.useCallback(async (currentFilters: Record<string, any>) => {
    setIsLoading(true);
    setError(null);
    setSelectedRows(new Set());
    try {
      const result = await fetchDataFunction(currentPage, pageSize, currentFilters);
      setData(result.data);
      setTotalCount(result.totalCount);
    } catch (err) {
      setError(`Не удалось загрузить данные.`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchDataFunction, currentPage, pageSize]);

  // Reset page when filters change (debounced)
  React.useEffect(() => {
      setCurrentPage(1);
  }, [debouncedFilters]);

  // Trigger fetch when debounced filters or pagination changes
  React.useEffect(() => {
    fetchData(debouncedFilters);
  }, [fetchData, debouncedFilters]);

  React.useImperativeHandle(ref, () => ({
    refreshData: () => fetchData(debouncedFilters),
  }));

  const sortedData = React.useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const columnConfig = columns.find(c => (c.sortKey || c.key) === sortConfig.key);
        if (!columnConfig) return 0;
        
        const getSortValue = (item: T) => {
            const key = columnConfig.sortKey || columnConfig.key;
            return item[key as keyof T];
        };

        const valA = getSortValue(a);
        const valB = getSortValue(b);

        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        
        if (typeof valA === 'string' && typeof valB === 'string') {
            const dateA = parseDate(valA);
            const dateB = parseDate(valB);
            if (dateA && dateB) {
                if (dateA.getTime() < dateB.getTime()) return sortConfig.direction === 'asc' ? -1 : 1;
                if (dateA.getTime() > dateB.getTime()) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            }
        }
        
        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig, columns]);

  const handleSort = (key: keyof T | string) => {
      let direction: 'asc' | 'desc' = 'asc';
      if (sortConfig.key === key && sortConfig.direction === 'asc') {
          direction = 'desc';
      }
      setSortConfig({ key, direction });
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name: string, dates: [Date | null, Date | null] | null) => {
    const [start, end] = dates || [null, null];
    setFilters(prev => ({
        ...prev,
        [`${name}From`]: start,
        [`${name}To`]: end,
    }));
  };

  const handleResetFilters = () => {
      setFilters(initialFiltersRef.current);
  };
  
  const isAllSelected = selectedRows.size === data.length && data.length > 0;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRows(new Set(data.map(item => item.id)));
    } else {
      setSelectedRows(new Set());
    }
  };
  
  const handleSelectRow = (id: string) => {
    const newSelectedRows = new Set(selectedRows);
    if (newSelectedRows.has(id)) {
        newSelectedRows.delete(id);
    } else {
        newSelectedRows.add(id);
    }
    setSelectedRows(newSelectedRows);
  };

  // Helper for modal logic
  const closeConfirmModal = () => setConfirmModal(prev => ({ ...prev, isOpen: false }));

  const executeConfirmAction = async () => {
      setIsActionProcessing(true);
      try {
          await confirmModal.onConfirm();
          closeConfirmModal();
      } catch (e) {
          console.error("Action failed", e);
      } finally {
          setIsActionProcessing(false);
      }
  };

  const archiveSelected = () => {
    if (selectedRows.size === 0) return;

    setConfirmModal({
        isOpen: true,
        title: 'Архивация записей',
        message: `Вы уверены, что хотите архивировать выбранные элементы (${selectedRows.size} шт.)?`,
        confirmLabel: 'Архивировать',
        type: 'warning',
        onConfirm: async () => {
            try {
                await itemActions.archive(Array.from(selectedRows));
                addToast(`Успешно архивировано ${selectedRows.size} элементов`, 'success');
                fetchData(debouncedFilters);
                setSelectedRows(new Set());
            } catch (e: any) {
                addToast(e.message || "Не удалось архивировать элементы.", 'error');
            }
        }
    });
  };

  const restoreSelected = () => {
      if (selectedRows.size === 0) return;

      setConfirmModal({
        isOpen: true,
        title: 'Восстановление записей',
        message: `Вы уверены, что хотите восстановить выбранные элементы (${selectedRows.size} шт.)?`,
        confirmLabel: 'Восстановить',
        type: 'info',
        onConfirm: async () => {
            try {
                await itemActions.restore(Array.from(selectedRows));
                addToast(`Успешно восстановлено ${selectedRows.size} элементов`, 'success');
                fetchData(debouncedFilters);
                setSelectedRows(new Set());
            } catch (e: any) {
                addToast(e.message || "Не удалось восстановить элементы.", 'error');
            }
        }
    });
  };

  const handleArchiveSingle = (id: string) => {
      setConfirmModal({
        isOpen: true,
        title: 'Архивация',
        message: 'Вы уверены, что хотите архивировать этот элемент?',
        confirmLabel: 'Архивировать',
        type: 'warning',
        onConfirm: async () => {
            try {
                await itemActions.archive([id]);
                addToast('Элемент архивирован', 'success');
                fetchData(debouncedFilters);
            } catch (e: any) {
                addToast(e.message || "Не удалось архивировать элемент.", 'error');
            }
        }
    });
  };

  const handleRestoreSingle = (id: string) => {
      setConfirmModal({
        isOpen: true,
        title: 'Восстановление',
        message: 'Вы уверены, что хотите восстановить этот элемент?',
        confirmLabel: 'Восстановить',
        type: 'info',
        onConfirm: async () => {
            try {
                await itemActions.restore([id]);
                addToast('Элемент восстановлен', 'success');
                fetchData(debouncedFilters);
            } catch (e: any) {
                addToast(e.message || "Не удалось восстановить элемент.", 'error');
            }
        }
    });
  };

  const handleDeleteSingle = (id: string) => {
      if (!itemActions.delete) return;
      setConfirmModal({
        isOpen: true,
        title: 'Удаление',
        message: 'Вы уверены, что хотите безвозвратно удалить этот элемент?',
        confirmLabel: 'Удалить',
        type: 'danger',
        onConfirm: async () => {
            try {
                await itemActions.delete!(id);
                addToast('Элемент удален', 'success');
                fetchData(debouncedFilters);
            } catch (e: any) {
                addToast(e.message || "Не удалось удалить элемент.", 'error');
            }
        }
    });
  };

  const currentIsArchiveView = isArchiveView ? isArchiveView(debouncedFilters) : false;
  
  // Check if current filters differ from initial to show Reset button
  const hasActiveFilters = JSON.stringify(filters) !== JSON.stringify(initialFiltersRef.current);

  // --- Dynamic Styles for Compact Mode ---
  const cellPadding = compactMode ? 'px-2 py-1.5' : 'px-4 py-3';
  const textSize = compactMode ? 'text-xs' : 'text-sm';
  // Add sticky top-0 and z-10 for sticky headers, plus explicit background colors to prevent transparency issues
  const thClass = `${cellPadding} text-left text-xs font-medium text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider whitespace-nowrap sticky top-0 z-10 bg-gray-50 dark:bg-slate-800`;

  const renderContent = () => {
    const colSpan = columns.length + (isGuest ? 0 : 1) + (showCheckboxes && !isGuest ? 1 : 0);
    if (isLoading) {
      return (
        <TableSkeletonLoader 
          columns={columns}
          rows={pageSize}
          showCheckboxes={showCheckboxes && !isGuest}
          showActions={!isGuest}
        />
      );
    }
    if (error) return <tr><td colSpan={colSpan} className="text-center py-10 text-red-500"><DynamicIcon name="ExclamationTriangleIcon" className="w-10 h-10 mx-auto mb-2" />{error}</td></tr>;
    
    if (sortedData.length === 0) {
      return (
        <tr>
          <td colSpan={colSpan}>
            <EmptyState 
              title="Данные не найдены" 
              description={hasActiveFilters ? "Попробуйте изменить параметры поиска или фильтры." : "В этом разделе пока нет записей."}
              icon="SearchIcon"
              action={hasActiveFilters ? (
                <button onClick={handleResetFilters} className="text-teal-custom hover:underline text-sm">Сбросить фильтры</button>
              ) : undefined}
            />
          </td>
        </tr>
      );
    }
    
    return sortedData.map(item => (
      <tr key={item.id} className={`transition-colors cursor-pointer ${showCheckboxes && selectedRows.has(item.id) ? 'bg-teal-custom/10 dark:bg-teal-custom/20' : 'hover:bg-teal-custom/5 dark:hover:bg-teal-custom/10'}`} onClick={() => itemActions.view(item)}>
        {showCheckboxes && !isGuest && (
          <td 
            className={`${cellPadding} w-12 text-center`} 
            onClick={(e) => {
                e.stopPropagation(); // Prevent row click (view details)
                handleSelectRow(item.id); // Toggle selection via cell click
            }}
          >
            <input 
                type="checkbox" 
                checked={selectedRows.has(item.id)} 
                onChange={() => handleSelectRow(item.id)} // Direct handler on input
                onClick={(e) => e.stopPropagation()} // Stop bubbling
                className="form-checkbox h-4 w-4 rounded-full bg-white dark:bg-dark-card-bg border-2 border-gray-400 dark:border-slate-500 text-teal-custom checked:bg-teal-custom checked:border-transparent focus:ring-teal-custom focus:ring-offset-2 cursor-pointer" 
            />
          </td>
        )}
        {columns.map(col => (
          <td key={String(col.key)} className={`${cellPadding} whitespace-nowrap ${textSize} text-text-main dark:text-dark-text-main ${col.className || ''}`}>
            {col.render(item)}
          </td>
        ))}
        {!isGuest && (
          <td className={`${cellPadding} text-center`} onClick={(e) => e.stopPropagation()}>
            <Dropdown align="right" width="w-40" trigger={<button aria-label="Действия" className="p-1 text-gray-400 dark:text-slate-400 hover:text-teal-custom rounded-full hover:bg-gray-100 dark:hover:bg-dark-hover-bg"><DynamicIcon name="EllipsisVerticalIcon" className="w-5 h-5" /></button>}>
              <DropdownItem onClick={() => itemActions.view(item)}><DynamicIcon name="EyeIcon" className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" />Просмотр</DropdownItem>
              {currentIsArchiveView ? (
                <DropdownItem onClick={() => handleRestoreSingle(item.id)}><DynamicIcon name="ArrowUturnLeftIcon" className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" />Восстановить</DropdownItem>
              ) : (
                <>
                  {itemActions.edit && <DropdownItem onClick={() => itemActions.edit!(item)}><DynamicIcon name="PencilIcon" className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" />Изменить</DropdownItem>}
                  <DropdownItem onClick={() => handleArchiveSingle(item.id)} className="text-orange-600 hover:bg-orange-50 hover:text-orange-700 dark:hover:bg-orange-500/10 dark:hover:text-orange-500"><DynamicIcon name="ArchiveBoxIcon" className="w-4 h-4 mr-2" />Архивировать</DropdownItem>
                </>
              )}
              {itemActions.delete && (
                  <DropdownItem onClick={() => handleDeleteSingle(item.id)} className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-500"><DynamicIcon name="TrashIcon" className="w-4 h-4 mr-2" />Удалить</DropdownItem>
              )}
            </Dropdown>
          </td>
        )}
      </tr>
    ));
  };

  const renderMobileContent = () => {
    if (isLoading) {
        return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow animate-pulse h-32"></div>)}</div>;
    }
    if (error) return <div className="text-center py-10 text-red-500"><DynamicIcon name="ExclamationTriangleIcon" className="w-10 h-10 mx-auto mb-2" />{error}</div>;
    
    if (sortedData.length === 0) {
        return (
            <EmptyState 
              title="Данные не найдены" 
              description={hasActiveFilters ? "Попробуйте изменить параметры поиска или фильтры." : undefined}
              icon="SearchIcon"
            />
        );
    }

    return (
        <div className="space-y-4">
            {sortedData.map(item => {
                const actions = !isGuest ? (
                    <div className="flex items-center space-x-3">
                        <button onClick={(e) => { e.stopPropagation(); itemActions.view(item); }} className="p-3 text-gray-500 hover:text-teal-custom bg-gray-100 dark:bg-slate-700 rounded-full transition-colors active:bg-gray-200 dark:active:bg-slate-600">
                            <DynamicIcon name="EyeIcon" className="w-5 h-5" />
                        </button>
                        {!currentIsArchiveView && itemActions.edit && (
                            <button onClick={(e) => { e.stopPropagation(); itemActions.edit!(item); }} className="p-3 text-gray-500 hover:text-teal-custom bg-gray-100 dark:bg-slate-700 rounded-full transition-colors active:bg-gray-200 dark:active:bg-slate-600">
                                <DynamicIcon name="PencilIcon" className="w-5 h-5" />
                            </button>
                        )}
                         {!currentIsArchiveView && (
                            <button onClick={(e) => { e.stopPropagation(); handleArchiveSingle(item.id); }} className="p-3 text-orange-500 hover:text-orange-700 bg-orange-50 dark:bg-orange-900/20 rounded-full transition-colors active:bg-orange-100 dark:active:bg-orange-900/40">
                                <DynamicIcon name="ArchiveBoxIcon" className="w-5 h-5" />
                            </button>
                        )}
                         {currentIsArchiveView && (
                            <button onClick={(e) => { e.stopPropagation(); handleRestoreSingle(item.id); }} className="p-3 text-gray-500 hover:text-gray-700 bg-gray-100 dark:bg-slate-700 rounded-full transition-colors active:bg-gray-200 dark:active:bg-slate-600">
                                <DynamicIcon name="ArrowUturnLeftIcon" className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                ) : null;

                if (renderCard) {
                    return <div key={item.id} onClick={() => itemActions.view(item)}>{renderCard(item, actions)}</div>;
                }

                return (
                    <div key={item.id} className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow border border-gray-200 dark:border-dark-border" onClick={() => itemActions.view(item)}>
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <span className="text-xs text-text-secondary dark:text-dark-text-secondary block">{columns[0].header}</span>
                                <div className="font-medium text-text-main dark:text-dark-text-main">{columns[0].render(item)}</div>
                            </div>
                            {actions}
                        </div>
                        <div className="space-y-2">
                            {columns.slice(1, 4).map(col => (
                                <div key={String(col.key)}>
                                    <span className="text-xs text-text-secondary dark:text-dark-text-secondary">{col.header}: </span>
                                    <span className="text-sm text-text-main dark:text-dark-text-main">{col.render(item)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const renderPagination = () => {
    if (isLoading || totalPages <= 1) return null;
    return (
      <div className="flex flex-col sm:flex-row items-center justify-between mt-4 text-sm text-text-secondary dark:text-dark-text-secondary gap-4">
        <div className="text-center sm:text-left">
          <span>Страница <strong>{currentPage}</strong> из <strong>{totalPages}</strong></span>
          <span className="hidden sm:inline ml-4">|</span>
          <span className="block sm:inline ml-0 sm:ml-4">Всего записей: <strong>{totalCount}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 border dark:border-dark-border rounded-md disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-dark-hover-bg"
          >
            Назад
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 border dark:border-dark-border rounded-md disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-dark-hover-bg"
          >
            Вперед
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-card-bg dark:bg-dark-card-bg p-4 sm:p-6 rounded-lg shadow-md">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
            <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">{title}</h2>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">{subtitle}</p>
        </div>
        {hasActiveFilters && (
            <button 
                onClick={handleResetFilters}
                className="hidden md:flex text-sm text-teal-custom hover:underline items-center"
            >
                <DynamicIcon name="XMarkIcon" className="w-4 h-4 mr-1" />
                Очистить фильтры
            </button>
        )}
      </div>
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center space-x-3 flex-wrap gap-y-2">
            {renderActionButtons({ selectedRows, archiveSelected, restoreSelected, refreshData: () => fetchData(debouncedFilters), filters })}
        </div>
        
        {/* Mobile Filter Button */}
        <button 
            className="md:hidden flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-dark-border rounded-md text-sm font-medium text-text-main dark:text-dark-text-main bg-white dark:bg-dark-hover-bg relative"
            onClick={() => setIsFilterDrawerOpen(true)}
        >
            <DynamicIcon name="FilterIcon" className="w-4 h-4 mr-2" />
            Фильтры
            {hasActiveFilters && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-teal-custom rounded-full ring-2 ring-white dark:ring-dark-card-bg"></span>
            )}
        </button>
      </div>

      <div className="hidden md:block overflow-x-auto max-h-[70vh]">
        <table className="min-w-full relative">
          <thead className="border-b-2 border-gray-200 dark:border-slate-700">
            <tr>
              {showCheckboxes && !isGuest && (
                <th scope="col" className={`${cellPadding} w-12 text-center sticky top-0 z-10 bg-gray-50 dark:bg-slate-800`}>
                  <input type="checkbox" onChange={handleSelectAll} checked={isAllSelected} className="form-checkbox h-4 w-4 rounded-full bg-white dark:bg-dark-card-bg border-2 border-gray-400 dark:border-slate-500 text-teal-custom checked:bg-teal-custom" disabled={isLoading} />
                </th>
              )}
              {columns.map(col => (
                <th key={String(col.key)} scope="col" className={`${thClass} ${col.headerClassName || ''}`}>
                  <button
                      type="button"
                      onClick={() => handleSort(col.sortKey || (col.key as string))}
                      className="flex items-center space-x-1 group w-full"
                  >
                      <span className="truncate">{col.header}</span>
                      {sortConfig.key === (col.sortKey || col.key) ? (
                           <DynamicIcon name={sortConfig.direction === 'asc' ? 'ChevronUpIcon' : 'ChevronDownIcon'} className="w-4 h-4 text-text-main dark:text-dark-text-main" />
                      ) : (
                           <DynamicIcon name="ChevronUpDownIcon" className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                  </button>
                </th>
              ))}
              {!isGuest && <th scope="col" className={`${thClass} w-20 text-center`}>Действия</th>}
            </tr>
            {/* Filter row also needs to be sticky, but right below the header. 
                Standard sticky behavior for multiple rows works if they are both <th> or in <thead>. 
                We move the filter row INTO the sticky context. 
            */}
            <tr className="bg-gray-50 dark:bg-slate-800">
              {showCheckboxes && !isGuest && <td className="p-2 align-top sticky top-10 z-10 bg-gray-50 dark:bg-slate-800"></td>}
              {/* Note: Sticky filters is complex in a generic table without fixed column widths. 
                  For now, we only stick the main headers. If we want sticky filters, we'd need top-[height] offset. 
                  Let's stick with just header row for now as it's the most critical.
              */}
              {renderFilters({ filters, handleFilterChange, handleDateChange })}
              {!isGuest && <td className="p-2 align-top"></td>}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-card-bg divide-y divide-gray-100 dark:divide-slate-700">
            {renderContent()}
          </tbody>
        </table>
      </div>

      <div className="md:hidden">
          {renderMobileContent()}
      </div>

      {renderPagination()}

      {/* Mobile Filters Drawer */}
      <Drawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        title="Фильтры"
        footer={
            <div className="flex justify-between w-full">
                <button 
                    onClick={handleResetFilters}
                    className="text-sm text-text-secondary dark:text-dark-text-secondary hover:text-teal-custom"
                >
                    Сбросить
                </button>
                <button 
                    onClick={() => setIsFilterDrawerOpen(false)}
                    className="px-4 py-2 bg-teal-custom text-white text-sm font-medium rounded-md shadow hover:bg-teal-hover transition-colors"
                >
                    Применить
                </button>
            </div>
        }
      >
        <div className="space-y-4">
            <p className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider font-semibold mb-3">Параметры поиска</p>
            {/* 
                Reusing the renderFilters prop which normally renders <td> elements.
                We wrap it in a table structure to keep React happy, but style it for vertical layout.
            */}
            <table className="w-full block">
                <tbody className="block">
                    <tr className="flex flex-col gap-4">
                        {renderFilters({ filters, handleFilterChange, handleDateChange })}
                    </tr>
                </tbody>
            </table>
        </div>
      </Drawer>

      <ConfirmModal 
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={executeConfirmAction}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        type={confirmModal.type}
        isLoading={isActionProcessing}
      />
    </div>
  );
}

interface ResourcePageLayoutComponent {
  <T extends DataItem>(props: ResourcePageLayoutProps<T> & { ref?: React.Ref<ResourcePageLayoutRef> }): React.ReactElement;
}

const ResourcePageLayout = React.forwardRef(ResourcePageLayoutInner) as ResourcePageLayoutComponent;

export default ResourcePageLayout;