import * as React from 'react';
import DynamicIcon, { IconName } from '../icons';

interface KpiCardProps {
    icon: IconName;
    title: string;
    value: string | number;
}

const KpiCard: React.FC<KpiCardProps> = ({ icon, title, value }) => {
    return (
        <div className="bg-white dark:bg-dark-card-bg p-5 rounded-lg shadow-md border dark:border-dark-border flex items-center space-x-4">
            <div className="p-3 rounded-full bg-teal-custom/10">
                <DynamicIcon name={icon} className="w-6 h-6 text-teal-custom" />
            </div>
            <div>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary">{title}</p>
                <p className="text-2xl font-bold text-text-main dark:text-dark-text-main">{value}</p>
            </div>
        </div>
    );
};

export default KpiCard;