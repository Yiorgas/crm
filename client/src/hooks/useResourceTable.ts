
import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from '../utils/hooks';
import { deserializeParamsToFilters, serializeFiltersToParams, parseDate } from '../utils/helpers';
import { Column, PaginatedResponse } from '../types';
import { useAuth } from '../contexts/AuthContext';

type DataItem = { id: string; [key: string]: any };

interface UseResourceTableProps<T extends DataItem> {
    fetchDataFunction: (page: number, pageSize: number, filters: Record<string, any>) => Promise<PaginatedResponse<T>>;
    initialFilters: Record<string, any>;
    columns: Column<T>[];
}

export function useResourceTable<T extends DataItem>({ 
    fetchDataFunction, 
    initialFilters, 
    columns 
}: UseResourceTableProps<T>) {
    const { compactMode } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    // Filters state
    const [filters, setFilters] = React.useState(() => {
        if (Array.from(searchParams.keys()).length > 0) {
            return deserializeParamsToFilters(searchParams, initialFilters);
        }
        return initialFilters;
    });

    const initialFiltersRef = React.useRef(initialFilters);

    // Sync from URL
    React.useEffect(() => {
        if (searchParams.size > 0) {
            const newFilters = deserializeParamsToFilters(searchParams, initialFiltersRef.current);
            setFilters(prev => {
                if (JSON.stringify(newFilters) !== JSON.stringify(prev)) {
                    return newFilters;
                }
                return prev;
            });
        }
    }, [searchParams]);

    // Debounce and Sync to URL
    const debouncedFilters = useDebounce(filters, 500);

    React.useEffect(() => {
        const params = serializeFiltersToParams(debouncedFilters);
        if (params.toString() !== searchParams.toString()) {
            setSearchParams(params, { replace: true });
        }
    }, [debouncedFilters]);

    // Data State
    const [data, setData] = React.useState<T[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [totalCount, setTotalCount] = React.useState(0);
    const [currentPage, setCurrentPage] = React.useState(1);
    const [pageSize, setPageSize] = React.useState(compactMode ? 20 : 15);
    const [sortConfig, setSortConfig] = React.useState<{ key: keyof T | string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });

    // Update page size on mode change
    React.useEffect(() => {
        setPageSize(compactMode ? 20 : 15);
    }, [compactMode]);

    // Reset pagination on filter change
    React.useEffect(() => {
        setCurrentPage(1);
    }, [debouncedFilters]);

    // Fetch Data
    const fetchData = React.useCallback(async (currentFilters: Record<string, any>) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await fetchDataFunction(currentPage, pageSize, currentFilters);
            setData(result.data);
            setTotalCount(result.totalCount);
        } catch (err) {
            setError('Не удалось загрузить данные.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [fetchDataFunction, currentPage, pageSize]);

    React.useEffect(() => {
        fetchData(debouncedFilters);
    }, [fetchData, debouncedFilters]);

    // Sorting Logic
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

    return {
        data: sortedData,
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
        refreshData: () => fetchData(debouncedFilters),
        initialFiltersRef
    };
}
