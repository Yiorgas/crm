
import * as React from 'react';
import DynamicIcon from './icons';
import Drawer from './Drawer';
import { SpecialistRole, Column, PaginatedResponse } from '../types';
import { useToast } from '../contexts/ToastContext';
import ConfirmModal from './ConfirmModal';
import { useResourceTable } from '../hooks/useResourceTable';
import { useResourceSelection } from '../hooks/useResourceSelection';
import { ResourceTable } from './resource-view/ResourceTable';
import { ResourceMobileList } from './resource-view/ResourceMobileList';
import { ResourcePagination } from './resource-view/ResourcePagination';
import { useAuth } from '../contexts/AuthContext';

type DataItem = { id: string;[key: string]: any };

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
    delete?: (id: string) => Promise<any>;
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

  // Custom Hook for Table Data & Logic
  const {
    data,
    isLoading,
    error,
    totalCount,
    currentPage,
    pageSize,
    filters,
    debouncedFilters,
    sortConfig,
    setCurrentPage,
    handleSort,
    handleFilterChange,
    handleDateChange,
    handleResetFilters,
    refreshData,
    initialFiltersRef
  } = useResourceTable({ fetchDataFunction, initialFilters, columns });

  // Custom Hook for Selection Logic
  const {
    selectedRows,
    setSelectedRows,
    handleSelectAll,
    handleSelectRow,
    clearSelection
  } = useResourceSelection(data);

  // Expose refresh method
  React.useImperativeHandle(ref, () => ({
    refreshData
  }));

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
    onConfirm: async () => { },
  });
  const [isActionProcessing, setIsActionProcessing] = React.useState(false);

  const isGuest = userRole === SpecialistRole.Guest;
  const currentIsArchiveView = isArchiveView ? isArchiveView(debouncedFilters) : false;
  const hasActiveFilters = JSON.stringify(filters) !== JSON.stringify(initialFiltersRef.current);
  const totalPages = Math.ceil(totalCount / pageSize);

  // --- Modal & Action Handlers ---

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
          refreshData();
          clearSelection();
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
          refreshData();
          clearSelection();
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
          refreshData();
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
          refreshData();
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
          refreshData();
        } catch (e: any) {
          addToast(e.message || "Не удалось удалить элемент.", 'error');
        }
      }
    });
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
          {renderActionButtons({ selectedRows, archiveSelected, restoreSelected, refreshData, filters })}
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

      <ResourceTable
        data={data}
        columns={columns}
        isLoading={isLoading}
        error={error}
        isGuest={isGuest}
        showCheckboxes={showCheckboxes && !isGuest}
        selectedRows={selectedRows}
        onSelectAll={handleSelectAll}
        onSelectRow={handleSelectRow}
        onSort={handleSort}
        sortConfig={sortConfig}
        itemActions={itemActions}
        isArchiveView={currentIsArchiveView}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        handleRestoreSingle={handleRestoreSingle}
        handleArchiveSingle={handleArchiveSingle}
        handleDeleteSingle={handleDeleteSingle}
        renderFilters={renderFilters}
        filters={filters}
        handleFilterChange={handleFilterChange}
        handleDateChange={handleDateChange}
        compactMode={compactMode}
      />

      <div className="md:hidden">
        <ResourceMobileList
          data={data}
          columns={columns}
          isLoading={isLoading}
          error={error}
          isGuest={isGuest}
          hasActiveFilters={hasActiveFilters}
          itemActions={itemActions}
          isArchiveView={currentIsArchiveView}
          handleRestoreSingle={handleRestoreSingle}
          handleArchiveSingle={handleArchiveSingle}
          renderCard={renderCard}
        />
      </div>

      <ResourcePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        isLoading={isLoading}
        onPageChange={setCurrentPage}
      />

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