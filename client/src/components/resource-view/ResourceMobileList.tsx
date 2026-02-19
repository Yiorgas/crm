
import * as React from 'react';
import DynamicIcon from '../icons';
import EmptyState from '../EmptyState';
import { Column } from '../../types';

interface ResourceMobileListProps<T> {
    data: T[];
    columns: Column<T>[];
    isLoading: boolean;
    error: string | null;
    isGuest: boolean;
    hasActiveFilters: boolean;
    itemActions: {
        view: (item: T) => void;
        edit?: (item: T) => void;
    };
    isArchiveView?: boolean;
    handleRestoreSingle?: (id: string) => void;
    handleArchiveSingle?: (id: string) => void;
    renderCard?: (item: T, actions: React.ReactNode) => React.ReactNode;
}

export function ResourceMobileList<T extends { id: string }>({
    data,
    columns,
    isLoading,
    error,
    isGuest,
    hasActiveFilters,
    itemActions,
    isArchiveView,
    handleRestoreSingle,
    handleArchiveSingle,
    renderCard
}: ResourceMobileListProps<T>) {

    if (isLoading) {
        return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow animate-pulse h-32"></div>)}</div>;
    }

    if (error) return <div className="text-center py-10 text-red-500"><DynamicIcon name="ExclamationTriangleIcon" className="w-10 h-10 mx-auto mb-2" />{error}</div>;

    if (data.length === 0) {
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
            {data.map(item => {
                const actions = !isGuest ? (
                    <div className="flex items-center space-x-3">
                        <button onClick={(e) => { e.stopPropagation(); itemActions.view(item); }} className="p-3 text-gray-500 hover:text-teal-custom bg-gray-100 dark:bg-slate-700 rounded-full transition-colors active:bg-gray-200 dark:active:bg-slate-600">
                            <DynamicIcon name="EyeIcon" className="w-5 h-5" />
                        </button>
                        {!isArchiveView && itemActions.edit && (
                            <button onClick={(e) => { e.stopPropagation(); itemActions.edit!(item); }} className="p-3 text-gray-500 hover:text-teal-custom bg-gray-100 dark:bg-slate-700 rounded-full transition-colors active:bg-gray-200 dark:active:bg-slate-600">
                                <DynamicIcon name="PencilIcon" className="w-5 h-5" />
                            </button>
                        )}
                        {!isArchiveView && handleArchiveSingle && (
                            <button onClick={(e) => { e.stopPropagation(); handleArchiveSingle(item.id); }} className="p-3 text-orange-500 hover:text-orange-700 bg-orange-50 dark:bg-orange-900/20 rounded-full transition-colors active:bg-orange-100 dark:active:bg-orange-900/40">
                                <DynamicIcon name="ArchiveBoxIcon" className="w-5 h-5" />
                            </button>
                        )}
                        {isArchiveView && handleRestoreSingle && (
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
}
