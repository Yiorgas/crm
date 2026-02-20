
import * as React from 'react';
import DynamicIcon from '../icons';
import Dropdown, { DropdownItem } from '../Dropdown';
import EmptyState from '../EmptyState';
import TableSkeletonLoader from '../TableSkeletonLoader';
import { Column, SpecialistRole } from '../../types';

interface ResourceTableProps<T> {
    data: T[];
    columns: Column<T>[];
    isLoading: boolean;
    error: string | null;
    isGuest: boolean;
    showCheckboxes: boolean;
    selectedRows: Set<string>;
    onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSelectRow: (id: string) => void;
    onSort: (key: string) => void;
    sortConfig: { key: keyof T | string | null; direction: 'asc' | 'desc' };
    itemActions: {
        view: (item: T) => void;
        edit?: (item: T) => void;
        delete?: (id: string) => Promise<any>;
    };
    isArchiveView?: boolean;
    hasActiveFilters: boolean; // For empty state message
    onResetFilters: () => void; // For empty state action
    handleRestoreSingle?: (id: string) => void;
    handleArchiveSingle?: (id: string) => void;
    handleDeleteSingle?: (id: string) => void;
    // Render props
    renderFilters: (props: any) => React.ReactNode;
    filters: any;
    handleFilterChange: any;
    handleDateChange: any;
    compactMode: boolean;
}

export function ResourceTable<T extends { id: string, [key: string]: any }>({
    data,
    columns,
    isLoading,
    error,
    isGuest,
    showCheckboxes,
    selectedRows,
    onSelectAll,
    onSelectRow,
    onSort,
    sortConfig,
    itemActions,
    isArchiveView,
    hasActiveFilters,
    onResetFilters,
    handleRestoreSingle,
    handleArchiveSingle,
    handleDeleteSingle,
    renderFilters,
    filters,
    handleFilterChange,
    handleDateChange,
    compactMode
}: ResourceTableProps<T>) {

    const cellPadding = compactMode ? 'px-2 py-1.5' : 'px-4 py-3';
    const textSize = compactMode ? 'text-xs' : 'text-sm';
    const thClass = `${cellPadding} text-left text-xs font-medium text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider whitespace-nowrap sticky top-0 z-10 bg-gray-50 dark:bg-slate-800`;

    const isAllSelected = selectedRows.size === data.length && data.length > 0;
    const colSpan = columns.length + (isGuest ? 0 : 1) + (showCheckboxes && !isGuest ? 1 : 0);

    if (isLoading) {
        return (
            <div className="hidden md:block overflow-x-auto max-h-[70vh]">
                <table className="min-w-full"><tbody>
                    <TableSkeletonLoader
                        columns={columns}
                        rows={10}
                        showCheckboxes={showCheckboxes && !isGuest}
                        showActions={!isGuest}
                    />
                </tbody></table>
            </div>
        );
    }

    if (error) return <div className="text-center py-10 text-red-500"><DynamicIcon name="ExclamationTriangleIcon" className="w-10 h-10 mx-auto mb-2" />{error}</div>;

    const renderContent = () => {
        if (data.length === 0) {
            return (
                <tr>
                    <td colSpan={colSpan}>
                        <EmptyState
                            title="Данные не найдены"
                            description={hasActiveFilters ? "Попробуйте изменить параметры поиска или фильтры." : "В этом разделе пока нет записей."}
                            icon="SearchIcon"
                            action={hasActiveFilters ? (
                                <button onClick={onResetFilters} className="text-teal-custom hover:underline text-sm">Сбросить фильтры</button>
                            ) : undefined}
                        />
                    </td>
                </tr>
            );
        }

        return data.map(item => (
            <tr key={item.id} className={`transition-colors cursor-pointer ${showCheckboxes && selectedRows.has(item.id) ? 'bg-teal-custom/10 dark:bg-teal-custom/20' : 'hover:bg-teal-custom/5 dark:hover:bg-teal-custom/10'}`} onClick={() => itemActions.view(item)}>
                {showCheckboxes && !isGuest && (
                    <td
                        className={`${cellPadding} w-12 text-center`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelectRow(item.id);
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={selectedRows.has(item.id)}
                            onChange={() => onSelectRow(item.id)}
                            onClick={(e) => e.stopPropagation()}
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
                            {isArchiveView ? (
                                handleRestoreSingle && <DropdownItem onClick={() => handleRestoreSingle(item.id)}><DynamicIcon name="ArrowUturnLeftIcon" className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" />Восстановить</DropdownItem>
                            ) : (
                                <>
                                    {itemActions.edit && <DropdownItem onClick={() => itemActions.edit!(item)}><DynamicIcon name="PencilIcon" className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" />Изменить</DropdownItem>}
                                    {handleArchiveSingle && <DropdownItem onClick={() => handleArchiveSingle(item.id)} className="text-orange-600 hover:bg-orange-50 hover:text-orange-700 dark:hover:bg-orange-500/10 dark:hover:text-orange-500"><DynamicIcon name="ArchiveBoxIcon" className="w-4 h-4 mr-2" />Архивировать</DropdownItem>}
                                </>
                            )}
                            {itemActions.delete && handleDeleteSingle && (
                                <DropdownItem onClick={() => handleDeleteSingle(item.id)} className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-500"><DynamicIcon name="TrashIcon" className="w-4 h-4 mr-2" />Удалить</DropdownItem>
                            )}
                        </Dropdown>
                    </td>
                )}
            </tr>
        ));
    };

    return (
        <div className="hidden md:block overflow-x-auto max-h-[70vh]">
            <table className="min-w-full relative">
                <thead className="border-b-2 border-gray-200 dark:border-slate-700">
                    <tr>
                        {showCheckboxes && !isGuest && (
                            <th scope="col" className={`${cellPadding} w-12 text-center sticky top-0 z-10 bg-gray-50 dark:bg-slate-800`}>
                                <input type="checkbox" onChange={onSelectAll} checked={isAllSelected} className="form-checkbox h-4 w-4 rounded-full bg-white dark:bg-dark-card-bg border-2 border-gray-400 dark:border-slate-500 text-teal-custom checked:bg-teal-custom" disabled={isLoading} />
                            </th>
                        )}
                        {columns.map(col => (
                            <th key={String(col.key)} scope="col" className={`${thClass} ${col.headerClassName || ''}`}>
                                <button
                                    type="button"
                                    onClick={() => onSort(String(col.sortKey || col.key))}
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
                    <tr className="bg-gray-50 dark:bg-slate-800">
                        {showCheckboxes && !isGuest && <td className="p-2 align-top sticky top-10 z-10 bg-gray-50 dark:bg-slate-800"></td>}
                        {renderFilters({ filters, handleFilterChange, handleDateChange })}
                        {!isGuest && <td className="p-2 align-top"></td>}
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-dark-card-bg divide-y divide-gray-100 dark:divide-slate-700">
                    {renderContent()}
                </tbody>
            </table>
        </div>
    );
}
