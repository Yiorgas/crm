
import * as React from 'react';
import { Column } from '../types';

interface TableSkeletonLoaderProps<T> {
  columns: Column<T>[];
  rows?: number;
  showCheckboxes?: boolean;
  showActions?: boolean;
}

function TableSkeletonLoader<T extends {}>({ columns, rows = 10, showCheckboxes = false, showActions = false }: TableSkeletonLoaderProps<T>) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} className="animate-pulse">
          {showCheckboxes && (
            <td className="px-4 py-3 w-12 text-center">
              <div className="h-5 w-5 bg-gray-200 rounded-full"></div>
            </td>
          )}
          {columns.map((col, colIndex) => (
            <td key={`${rowIndex}-${colIndex}`} className="px-4 py-3 whitespace-nowrap text-sm">
              <div className={`h-4 bg-gray-200 rounded ${colIndex % 2 === 0 ? 'w-3/4' : 'w-5/6'}`}></div>
            </td>
          ))}
          {showActions && (
            <td className="px-4 py-3 w-20 text-center">
               <div className="h-6 w-6 bg-gray-200 rounded-full mx-auto"></div>
            </td>
          )}
        </tr>
      ))}
    </>
  );
}

export default TableSkeletonLoader;
