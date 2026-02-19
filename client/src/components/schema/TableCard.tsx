
import * as React from 'react';
import DynamicIcon from '../icons';
import { TableSchema } from '../../data/dbSchema';

const TableCard: React.FC<{ table: TableSchema }> = ({ table }) => (
    <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-md border dark:border-dark-border flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-slate-800/50 rounded-t-lg">
            <div className="flex items-center">
                <DynamicIcon name={table.icon} className="w-6 h-6 text-teal-custom mr-3" />
                <h3 className="text-lg font-bold text-text-main dark:text-dark-text-main">{table.name}</h3>
            </div>
            <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">{table.description}</p>
        </div>
        <div className="p-2 flex-grow overflow-x-auto">
            <table className="w-full text-sm">
                <tbody>
                    {table.fields.map((field, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-slate-700 last:border-none hover:bg-teal-custom/5 dark:hover:bg-teal-custom/10">
                            <td className="p-2.5 font-mono text-gray-700 dark:text-slate-300 w-1/3">{field.name}</td>
                            <td className="p-2.5 text-sky-700 dark:text-sky-400 font-medium w-1/4">{field.type}</td>
                            <td className="p-2.5 w-auto">
                                <div className="flex items-center space-x-2">
                                    {field.pk && <span title="Primary Key" className="px-1.5 py-0.5 text-xs font-bold text-amber-800 bg-amber-200 rounded-md">PK</span>}
                                    {field.fk && <span title={`Foreign Key to ${field.fk.table}(${field.fk.field})`} className="px-1.5 py-0.5 text-xs font-bold text-indigo-800 bg-indigo-200 rounded-md">FK</span>}
                                    <span className="text-text-secondary dark:text-dark-text-secondary text-xs">{field.description}</span>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

export default TableCard;
