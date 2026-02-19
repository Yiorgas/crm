
import * as React from 'react';

interface ResourcePaginationProps {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    isLoading: boolean;
    onPageChange: (page: number) => void;
}

export const ResourcePagination: React.FC<ResourcePaginationProps> = ({
    currentPage,
    totalPages,
    totalCount,
    isLoading,
    onPageChange
}) => {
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
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 border dark:border-dark-border rounded-md disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-dark-hover-bg transition-colors"
                >
                    Назад
                </button>
                <button
                    onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 border dark:border-dark-border rounded-md disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-dark-hover-bg transition-colors"
                >
                    Вперед
                </button>
            </div>
        </div>
    );
};
