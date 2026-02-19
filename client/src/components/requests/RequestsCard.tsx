import React, { ReactNode } from 'react';
import DynamicIcon from '../icons';
import { DetailedRequestItem } from '../../types';
import { getBadgeStyles, formatDateForDisplay } from '../../utils/helpers';

interface RequestsCardProps {
    item: DetailedRequestItem;
    actions: ReactNode;
}

const RequestsCard: React.FC<RequestsCardProps> = ({ item, actions }) => {
    return (
        <div className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow border border-gray-200 dark:border-dark-border flex flex-col gap-2">
            <div className="flex justify-between items-start">
                <span className="font-mono text-xs text-text-secondary dark:text-dark-text-secondary">{item.request_number}</span>
                <div className="flex items-center gap-2">
                    <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status_name}</span>
                    {actions}
                </div>
            </div>
            <h4 className="font-semibold text-text-main dark:text-dark-text-main leading-tight">{item.request_theme}</h4>
            <div className="text-sm text-text-secondary dark:text-dark-text-secondary flex flex-wrap gap-x-4 gap-y-1">
                <span className="flex items-center gap-1"><DynamicIcon name="UserCircleIcon" className="w-3 h-3" /> {item.initiator_name}</span>
                <span className="flex items-center gap-1"><DynamicIcon name="CalendarIcon" className="w-3 h-3" /> {formatDateForDisplay(item.request_created_at)}</span>
            </div>
            <div className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
                <span className="font-medium text-xs uppercase tracking-wide">Исп:</span> {item.specialist_name}
            </div>
            <div className="flex items-center gap-2 mt-1">
                <span style={getBadgeStyles(item.priority_color)} className="px-2 py-0.5 text-[10px] font-semibold rounded-full">{item.priority_name}</span>
                <span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-[10px] font-semibold rounded-full">{item.category_name}</span>
            </div>
        </div>
    );
};

export default RequestsCard;
