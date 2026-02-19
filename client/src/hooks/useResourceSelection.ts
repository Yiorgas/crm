
import * as React from 'react';

export function useResourceSelection<T extends { id: string }>(data: T[]) {
    const [selectedRows, setSelectedRows] = React.useState<Set<string>>(new Set());

    const isAllSelected = selectedRows.size === data.length && data.length > 0;

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedRows(new Set(data.map(item => item.id)));
        } else {
            setSelectedRows(new Set());
        }
    };

    const handleSelectRow = (id: string, shiftKey: boolean = false) => {
        // Simple selection for now, shift+click range selection could be added here
        const newSelectedRows = new Set(selectedRows);
        if (newSelectedRows.has(id)) {
            newSelectedRows.delete(id);
        } else {
            newSelectedRows.add(id);
        }
        setSelectedRows(newSelectedRows);
    };

    const clearSelection = () => {
        setSelectedRows(new Set());
    };

    return {
        selectedRows,
        setSelectedRows,
        isAllSelected,
        handleSelectAll,
        handleSelectRow,
        clearSelection
    };
}
