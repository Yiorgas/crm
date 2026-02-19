

import * as React from 'react';
import * as api from '../services/api';
import DynamicIcon from '../components/icons';

type DbState = Record<string, any[]>;

const renderCellContent = (content: any) => {
    if (content === null || content === undefined) {
        return <span className="text-gray-400 italic">NULL</span>;
    }
    if (typeof content === 'boolean') {
        return content ? 
            <span className="text-green-600 font-semibold">true</span> : 
            <span className="text-red-600 font-semibold">false</span>;
    }
    if (Array.isArray(content) && content.length === 0) {
        return <span className="text-gray-400 italic">[]</span>;
    }
    if (typeof content === 'object') {
        return (
            <pre className="bg-gray-100 p-1.5 rounded text-xs overflow-x-auto max-w-xs">
                <code>{JSON.stringify(content, null, 2)}</code>
            </pre>
        );
    }
    return String(content);
};


const DataViewerPage: React.FC = () => {
    const [dbState, setDbState] = React.useState<DbState | null>(null);
    const [selectedTable, setSelectedTable] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const [isRefreshing, setIsRefreshing] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const fetchData = React.useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setIsRefreshing(true);
        } else {
            setIsLoading(true);
        }
        setError(null);
        try {
            // Cast the response to DbState (Record<string, any[]>) to fix type mismatch
            const data = await api.getRawDatabaseState() as unknown as DbState;
            setDbState(data);
            if (!selectedTable && data && Object.keys(data).length > 0) {
                setSelectedTable(Object.keys(data)[0]);
            } else if (selectedTable && data && !data[selectedTable]) {
                setSelectedTable(Object.keys(data).length > 0 ? Object.keys(data)[0] : null);
            }
        } catch (err) {
            setError('Не удалось загрузить состояние базы данных.');
            console.error(err);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [selectedTable]);

    React.useEffect(() => {
        fetchData(false);
    }, [fetchData]);

    const renderMainContent = () => {
        if (isLoading) {
            return (
                <div className="flex-1 flex items-center justify-center text-center">
                    <div>
                        <DynamicIcon name="CogIcon" className="w-10 h-10 text-gray-400 mx-auto animate-spin" />
                        <p className="mt-2 text-text-secondary">Загрузка данных...</p>
                    </div>
                </div>
            );
        }

        if (error) {
            return (
                <div className="flex-1 flex items-center justify-center text-center text-red-500">
                     <div>
                        <DynamicIcon name="ExclamationTriangleIcon" className="w-10 h-10 mx-auto mb-2" />
                        {error}
                    </div>
                </div>
            );
        }

        if (!selectedTable || !dbState) {
            return <div className="flex-1 flex items-center justify-center text-text-secondary">Выберите таблицу для просмотра данных.</div>;
        }

        const tableData = dbState[selectedTable];
        
        if (!tableData || tableData.length === 0) {
            return (
                <div className="flex-1 flex items-center justify-center text-text-secondary">
                    Таблица "{selectedTable}" пуста.
                </div>
            );
        }

        const headers = Object.keys(tableData[0]);

        return (
            <div className="flex-1 overflow-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100 sticky top-0 z-10">
                        <tr>
                            {headers.map(header => (
                                <th key={header} className="p-2.5 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap first:pl-4 last:pr-4">
                                    {header.replace(/_/g, ' ')}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {tableData.map((row, rowIndex) => (
                            <tr key={rowIndex} className="hover:bg-teal-custom/5">
                                {headers.map(header => (
                                    <td key={`${rowIndex}-${header}`} className="p-2.5 align-top first:pl-4 last:pr-4 text-text-main">
                                        {renderCellContent(row[header])}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )
    };

    return (
        <div className="flex flex-col h-full">
             <div className="bg-card-bg p-6 rounded-lg shadow-md mb-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-semibold text-text-main">Просмотр данных БД</h2>
                        <p className="text-sm text-text-secondary mt-1">
                           Прямой просмотр данных из симулированной "in-memory" базы данных.
                        </p>
                    </div>
                    <button 
                        onClick={() => fetchData(true)} 
                        disabled={isLoading || isRefreshing}
                        className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors border border-gray-300 text-text-main hover:bg-gray-50 disabled:opacity-50"
                    >
                        {isRefreshing ? (
                            <DynamicIcon name="CogIcon" className="w-5 h-5 animate-spin" />
                        ) : (
                            <DynamicIcon name="ArrowUturnLeftIcon" className="w-5 h-5" />
                        )}
                        <span>Обновить</span>
                    </button>
                </div>
            </div>

            <div className="flex-grow bg-card-bg rounded-lg shadow-md flex overflow-hidden">
                <aside className="w-64 bg-gray-50/75 border-r border-gray-200 p-4 flex-shrink-0 overflow-y-auto">
                    <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Таблицы</h3>
                    <nav className="space-y-1">
                        {dbState && Object.keys(dbState).map(tableName => (
                             <button
                                key={tableName}
                                onClick={() => setSelectedTable(tableName)}
                                className={`w-full text-left flex items-center justify-between space-x-3 px-3 py-2.5 rounded-lg transition-colors duration-150 ease-in-out text-sm
                                    ${selectedTable === tableName
                                    ? 'bg-teal-custom text-white shadow-sm font-medium'
                                    : 'hover:bg-gray-200/60 text-text-secondary hover:text-text-main font-normal'
                                    }`}
                            >
                                <span>{tableName}</span>
                                <span className={`text-xs px-1.5 py-0.5 rounded-full ${selectedTable === tableName ? 'bg-white/20' : 'bg-gray-200/80'}`}>{dbState[tableName]?.length}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                {renderMainContent()}
            </div>
        </div>
    );
};

export default DataViewerPage;