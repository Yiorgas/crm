
import * as React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import DynamicIcon from './icons';
import { StatItem, ChartDataItem } from '../types';
import * as api from '../services/api';
import DatePickerInput from './DatePickerInput';
import { useAuth } from '../contexts/AuthContext';
import EmptyState from './EmptyState';
import ChartTooltip from './ChartTooltip';


interface StatsCardProps {
    startDate: Date | null;
    endDate: Date | null;
    setDateRange: (range: [Date | null, Date | null]) => void;
}


const StatsCard: React.FC<StatsCardProps> = ({
    startDate, endDate, setDateRange
}) => {
  const { theme } = useAuth();
  const [stats, setStats] = React.useState<StatItem[]>([]);
  const [chartData, setChartData] = React.useState<ChartDataItem[]>([]);
  const [isDataLoading, setIsDataLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [accentColor, setAccentColor] = React.useState('#0176d3');

  // Effect to get the computed accent color for the chart
  React.useEffect(() => {
    // We get the computed style of a temporary element because the CSS variable is on :root
    const dummyEl = document.createElement('div');
    dummyEl.style.color = 'hsl(var(--color-accent))';
    document.body.appendChild(dummyEl);
    const computedColor = window.getComputedStyle(dummyEl).color;
    document.body.removeChild(dummyEl);
    setAccentColor(computedColor);
  }, [theme]); // Re-run if theme changes, as accent color might be theme-dependent in future

  React.useEffect(() => {
    const fetchData = async () => {
        setIsDataLoading(true);
        setError(null);
        try {
            const [statsData, chartData] = await Promise.all([
                api.getRequestStats(startDate, endDate),
                api.getRequestsChartData(startDate, endDate)
            ]);
            setStats(statsData);
            setChartData(chartData);
        } catch (error) {
            console.error("Failed to load dashboard stats", error);
            setError("Не удалось загрузить статистику");
        } finally {
            setIsDataLoading(false);
        }
    };
    fetchData();
  }, [startDate, endDate]);

  const renderChartControls = () => (
    <div className="w-full sm:w-72">
        <DatePickerInput
            startDate={startDate}
            endDate={endDate}
            onChange={(update: [Date | null, Date | null]) => {
                setDateRange(update);
            }}
            isClearable
            selectsRange
            placeholderText="За все время"
        />
    </div>
  );

  const isDark = theme === 'dark';
  const tickFill = isDark ? '#94A3B8' : '#64748B';
  const legendColor = isDark ? '#E2E8F0' : '#64748B';


  return (
    <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md h-full">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-y-3">
        <h2 className="text-xl font-semibold text-text-main dark:text-dark-text-main">Статистика заявок</h2>
        {renderChartControls()}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {stats.map((item) => (
          <div key={item.id} className="bg-gray-50 dark:bg-dark-hover-bg p-4 rounded-lg text-center shadow hover:shadow-lg transition-shadow">
            <div className={`w-10 h-10 ${item.color} rounded-md mx-auto mb-2 flex items-center justify-center`}>
              <DynamicIcon name={item.icon} className="w-5 h-5 text-white" />
            </div>
            <p className="text-xs text-text-secondary dark:text-dark-text-secondary">{item.title}</p>
            <p className="text-2xl font-bold text-text-main dark:text-dark-text-main">{item.count}</p>
          </div>
        ))}
      </div>
      <div className="h-60 md:h-64 mt-4 relative">
        {isDataLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-dark-card-bg/50 z-10">
                <DynamicIcon name="CogIcon" className="w-8 h-8 text-gray-400 animate-spin" />
            </div>
        )}
        {error && <div className="absolute inset-0 flex items-center justify-center text-red-500">{error}</div>}
        {!isDataLoading && !error && chartData.length > 0 && (
            <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -25, bottom: 5 }}>
                <CartesianGrid stroke={isDark ? '#334155' : '#E5E7EB'} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: tickFill }} dy={5} />
                <YAxis tick={{ fontSize: 12, fill: tickFill }} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: isDark ? '#334155' : '#F3F4F6', opacity: 0.4 }} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{top: -10, right: 0, color: legendColor }}/>
                <Bar 
                    dataKey="value" 
                    name="Заявки" 
                    fill={accentColor}
                    radius={[4, 4, 0, 0]} 
                />
            </BarChart>
            </ResponsiveContainer>
        )}
        {!isDataLoading && !error && chartData.length === 0 && (
           <div className="absolute inset-0 flex items-center justify-center">
             <EmptyState 
                title="Нет данных" 
                description="За выбранный период заявок не найдено."
                icon="ChartBarIcon"
                className="py-0"
             />
           </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
