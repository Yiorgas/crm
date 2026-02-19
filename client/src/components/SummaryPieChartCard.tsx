
import * as React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, Label } from 'recharts';
import { ChartDataItem } from '../types';
import DynamicIcon from './icons';
import { useAuth } from '../contexts/AuthContext';
import ChartTooltip from './ChartTooltip';

interface SummaryPieChartCardProps {
    title: string;
    groupOptions: { key: string, label: string }[];
    initialGroupBy: string;
    fetchDataFunction: (groupBy: string, startDate: Date | null, endDate: Date | null) => Promise<ChartDataItem[]>;
    colorMap: Record<string, string>; // Changed: Pass the map directly
    startDate: Date | null;
    endDate: Date | null;
    tooltipFormatter?: (value: number, name: string) => [string, string];
}

const SummaryPieChartCard: React.FC<SummaryPieChartCardProps> = ({
    title,
    groupOptions,
    initialGroupBy,
    fetchDataFunction,
    colorMap,
    startDate,
    endDate,
    tooltipFormatter,
}) => {
    const { theme } = useAuth();
    const [groupBy, setGroupBy] = React.useState<string>(initialGroupBy);
    const [chartData, setChartData] = React.useState<ChartDataItem[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        // Reset groupBy when options change to avoid invalid state
        if (!groupOptions.find(opt => opt.key === groupBy)) {
            setGroupBy(initialGroupBy);
        }
    }, [groupOptions, groupBy, initialGroupBy]);

    React.useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const data = await fetchDataFunction(groupBy, startDate, endDate);
                setChartData(data);
            } catch (error) {
                console.error(`Failed to load data for ${title} card:`, error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [groupBy, startDate, endDate, fetchDataFunction, title]);
    
    const total = React.useMemo(() => chartData.reduce((acc, entry) => acc + entry.value, 0), [chartData]);
    const isDark = theme === 'dark';
    
    const CustomLabel = ({ viewBox }: any) => {
        const { cx, cy } = viewBox;
        if (cx === undefined || cy === undefined) return null;
        return (
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                <tspan x={cx} dy="-0.5em" fontSize="1.875rem" fontWeight="bold" fill={isDark ? '#E2E8F0' : '#1E293B'}>{total}</tspan>
                <tspan x={cx} dy="1.4em" fontSize="0.75rem" fill={isDark ? '#94A3B8' : '#64748B'}>Всего</tspan>
            </text>
        );
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center h-full text-sm text-text-secondary dark:text-dark-text-secondary">
                    <DynamicIcon name="CogIcon" className="w-6 h-6 animate-spin mr-2" />
                    Загрузка...
                </div>
            );
        }
        if (chartData.length === 0) {
            return <div className="flex items-center justify-center h-full text-sm text-text-secondary dark:text-dark-text-secondary">Нет данных для отображения.</div>;
        }

        return (
             <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="40%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={75}
                            fill="#8884d8"
                            paddingAngle={3}
                            dataKey="value"
                            nameKey="name"
                        >
                            {chartData.map((entry) => (
                                <Cell key={`cell-${entry.name}`} fill={colorMap[entry.name] || '#6B7280'} />
                            ))}
                            {total > 0 && <Label content={<CustomLabel />} position="center" />}
                        </Pie>
                        <Tooltip content={<ChartTooltip formatter={tooltipFormatter} />} />
                        <Legend 
                            iconSize={10} 
                            wrapperStyle={{ 
                                fontSize: '12px', 
                                lineHeight: '20px',
                                color: isDark ? '#E2E8F0' : '#64748B'
                            }}
                            layout="vertical"
                            verticalAlign="middle"
                            align="right"
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        );
    };

    return (
        <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md h-full flex flex-col">
            <h2 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4">{title}</h2>
            <div className="bg-gray-100 dark:bg-dark-content-bg p-1 rounded-lg flex items-center space-x-1 mb-4">
                {groupOptions.map(opt => (
                     <button
                        key={opt.key}
                        onClick={() => setGroupBy(opt.key)}
                        className={`w-full px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
                            groupBy === opt.key ? 'bg-white dark:bg-dark-card-bg text-teal-custom shadow' : 'text-text-secondary dark:text-dark-text-secondary hover:bg-gray-200 dark:hover:bg-slate-700'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
            <div className="flex-grow flex items-center justify-center">
                {renderContent()}
            </div>
        </div>
    );
};

export default SummaryPieChartCard;
