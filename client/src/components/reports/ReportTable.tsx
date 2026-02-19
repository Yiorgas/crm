import * as React from 'react';

interface ReportTableProps {
    data: any[];
    columns: { key: string; header: string }[];
}

const ReportTable: React.FC<ReportTableProps> = ({ data, columns }) => {
    if (!data || data.length === 0) {
        return <p className="text-text-secondary dark:text-dark-text-secondary">Нет данных для отображения.</p>;
    }

    const thClass = "px-4 py-3 text-left text-xs font-medium text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider whitespace-nowrap";

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full">
                <thead className="bg-gray-50 dark:bg-slate-800 border-b-2 border-gray-200 dark:border-dark-border">
                    <tr>
                        {columns.map(col => (
                            <th key={col.key} scope="col" className={thClass}>
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-dark-card-bg divide-y divide-gray-100 dark:divide-slate-700">
                    {data.map((item, index) => (
                        <tr key={index} className="hover:bg-teal-custom/5 dark:hover:bg-teal-custom/10">
                            {columns.map(col => (
                                <td key={`${index}-${col.key}`} className="px-4 py-3 whitespace-nowrap text-sm text-text-main dark:text-dark-text-main">
                                    {item[col.key] === undefined || item[col.key] === null || item[col.key] === '' ? '—' : String(item[col.key])}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ReportTable;