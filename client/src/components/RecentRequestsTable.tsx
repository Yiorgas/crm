
import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { DetailedRequestItem } from '../types';
import * as api from '../services/api';
import DynamicIcon from './icons';
import { getBadgeStyles } from '../utils/helpers';

const RecentRequestsTable: React.FC = () => {
    const navigate = useNavigate();
    const [requests, setRequests] = React.useState<DetailedRequestItem[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchRecent = async () => {
            setIsLoading(true);
            try {
                const data = await api.getRecentRequests(5);
                setRequests(data);
            } catch (err) {
                console.error("Failed to load recent requests", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRecent();
    }, []);

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center h-full text-sm text-text-secondary dark:text-dark-text-secondary">
                    <DynamicIcon name="CogIcon" className="w-6 h-6 animate-spin mr-2" />
                    Загрузка...
                </div>
            );
        }
        if (requests.length === 0) {
            return <div className="flex items-center justify-center h-full text-sm text-text-secondary dark:text-dark-text-secondary">Нет активных заявок.</div>;
        }
        return (
            <table className="w-full text-sm">
                <tbody>
                    {requests.map(req => (
                        <tr key={req.id} className="border-b border-gray-100 dark:border-slate-700 last:border-b-0 hover:bg-gray-50/50 dark:hover:bg-slate-700/50">
                            <td className="p-3 font-medium text-text-main dark:text-dark-text-main">{req.request_number}</td>
                            <td className="p-3 text-text-secondary dark:text-dark-text-secondary truncate max-w-[150px]" title={req.request_theme}>{req.request_theme}</td>
                            <td className="p-3 text-right">
                                <span style={getBadgeStyles(req.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">
                                    {req.status_name}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    };

    return (
        <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-text-main dark:text-dark-text-main">Последние заявки</h2>
                <button 
                    onClick={() => navigate('/requests')} 
                    className="text-sm font-medium text-teal-custom hover:text-teal-hover"
                >
                    Все заявки
                </button>
            </div>
            <div className="flex-grow -mx-6 -mb-6 overflow-hidden rounded-b-lg">
               <div className="overflow-y-auto h-full">
                 {renderContent()}
               </div>
            </div>
        </div>
    );
};

export default RecentRequestsTable;