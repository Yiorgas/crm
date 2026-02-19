
import * as React from 'react';
import DynamicIcon, { IconName } from './icons';

interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: IconName;
    action?: React.ReactNode;
    className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ 
    title, 
    description, 
    icon = 'FolderOpenIcon', 
    action, 
    className = '' 
}) => {
    return (
        <div className={`flex flex-col items-center justify-center text-center p-8 ${className}`}>
            <div className="w-16 h-16 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 ring-8 ring-gray-50 dark:ring-slate-800/50 transition-all duration-300">
                <DynamicIcon name={icon} className="w-8 h-8 text-gray-400 dark:text-slate-500" />
            </div>
            <h3 className="text-lg font-medium text-text-main dark:text-dark-text-main mb-2">{title}</h3>
            {description && (
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary max-w-sm mb-6 leading-relaxed">
                    {description}
                </p>
            )}
            {action && (
                <div className="mt-2 animate-fade-in">
                    {action}
                </div>
            )}
        </div>
    );
};

export default EmptyState;
