
import * as React from 'react';
import { useAuth } from '../contexts/AuthContext';

interface ChartTooltipProps {
    active?: boolean;
    payload?: any[];
    label?: string;
    formatter?: (value: number, name: string) => [string, string];
}

const ChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, label, formatter }) => {
    const { theme } = useAuth();
    const isDark = theme === 'dark';

    if (active && payload && payload.length) {
        return (
            <div className={`p-3 rounded-lg shadow-lg border text-sm transition-colors duration-200 
                ${isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-gray-100 text-gray-800'}`}
            >
                {label && <p className={`font-semibold mb-2 ${isDark ? 'text-slate-300' : 'text-gray-600'}`}>{label}</p>}
                {payload.map((entry, index) => {
                    const value = entry.value;
                    const name = entry.name;
                    // Use formatter if provided, otherwise default format
                    const [formattedValue, formattedName] = formatter 
                        ? formatter(value, name) 
                        : [value, name];

                    return (
                        <div key={index} className="flex items-center space-x-2 py-0.5">
                            <span 
                                className="w-2.5 h-2.5 rounded-full" 
                                style={{ backgroundColor: entry.color || entry.fill }}
                            />
                            <span className="opacity-90">{formattedName}:</span>
                            <span className="font-bold">{formattedValue}</span>
                        </div>
                    );
                })}
            </div>
        );
    }

    return null;
};

export default ChartTooltip;
