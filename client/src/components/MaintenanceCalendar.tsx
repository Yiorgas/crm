
import * as React from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  addYears,
  isBefore,
  startOfYear,
  endOfYear,
  setMonth
} from 'date-fns';
import ru from 'date-fns/locale/ru';
import DynamicIcon from './icons';
import { MaintenanceTaskItem, MaintenanceStatus } from '../types';
import { getProjectedTasks } from '../utils/maintenanceUtils';

interface MaintenanceCalendarProps {
    tasks: MaintenanceTaskItem[];
    onTaskClick: (task: MaintenanceTaskItem) => void;
}

type ViewMode = 'month' | 'year';

// Updated logic for visually distinct task statuses
const getStatusColorClass = (status: MaintenanceStatus, isPast: boolean) => {
    if (status === MaintenanceStatus.Completed) {
        return 'bg-green-100 text-green-800 border-l-4 border-l-green-500 border-y border-r border-gray-200 dark:border-slate-600 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300';
    }
    if (status === MaintenanceStatus.Overdue || isPast) {
        return 'bg-red-50 text-red-800 border-l-4 border-l-red-500 border-y border-r border-gray-200 dark:border-slate-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300';
    }
    if (status === MaintenanceStatus.InProgress) {
        return 'bg-orange-50 text-orange-800 border-l-4 border-l-orange-500 border-y border-r border-gray-200 dark:border-slate-600 hover:bg-orange-100 dark:bg-orange-900/30 dark:text-orange-300';
    }
    // Scheduled / Default
    return 'bg-blue-50 text-blue-800 border-l-4 border-l-blue-500 border-y border-r border-gray-200 dark:border-slate-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300';
};

const getDotColorClass = (status: MaintenanceStatus) => {
    if (status === MaintenanceStatus.Completed) return 'bg-green-500';
    if (status === MaintenanceStatus.Overdue) return 'bg-red-500';
    if (status === MaintenanceStatus.InProgress) return 'bg-orange-500';
    return 'bg-blue-500';
}

const MaintenanceCalendar: React.FC<MaintenanceCalendarProps> = ({ tasks, onTaskClick }) => {
    const [currentDate, setCurrentDate] = React.useState(new Date());
    const [viewMode, setViewMode] = React.useState<ViewMode>('month');

    const nextPeriod = () => {
        if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
        else setCurrentDate(addYears(currentDate, 1));
    };

    const prevPeriod = () => {
        if (viewMode === 'month') setCurrentDate(addMonths(currentDate, -1));
        else setCurrentDate(addYears(currentDate, -1));
    };

    const today = new Date();

    // Memoize the day tasks map for the month view
    const { calendarDays, dayTasksMap } = React.useMemo(() => {
        if (viewMode !== 'month') return { calendarDays: [], dayTasksMap: [] };
        
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
        const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
        const days = eachDayOfInterval({ start: startDate, end: endDate });
        const projectedTasks = getProjectedTasks(tasks, startDate, endDate);
        
        return { calendarDays: days, dayTasksMap: projectedTasks };
    }, [currentDate, tasks, viewMode]);

    // Memoize the year tasks for year view
    const yearTasks = React.useMemo(() => {
        if (viewMode !== 'year') return [];
        const yearStart = startOfYear(currentDate);
        const yearEnd = endOfYear(currentDate);
        return getProjectedTasks(tasks, yearStart, yearEnd);
    }, [currentDate, tasks, viewMode]);

    const renderMonthView = () => {
        return (
            <div className="flex flex-col h-full border border-gray-200 dark:border-dark-border rounded-b-lg border-t-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <div className="min-w-[800px]"> {/* Enforce min width for grid */}
                        <div className="grid grid-cols-7 border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-slate-800">
                            {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(day => (
                                <div key={day} className="py-2 text-center text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                                    {day}
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 bg-white dark:bg-dark-card-bg">
                            {calendarDays.map((day, idx) => {
                                const tasksForDay = dayTasksMap.filter(t => isSameDay(t.date, day));
                                const isCurrentMonth = isSameMonth(day, currentDate);
                                const isToday = isSameDay(day, today);
                                const hasTasks = tasksForDay.length > 0;

                                return (
                                    <div 
                                        key={day.toString()} 
                                        className={`min-h-[120px] border-b border-r border-gray-200 dark:border-dark-border p-1 relative transition-colors
                                            ${!isCurrentMonth ? 'bg-gray-50/50 dark:bg-slate-800/30 text-gray-400' : ''}
                                            ${hasTasks && isCurrentMonth ? 'bg-slate-50/50 dark:bg-slate-800/50' : ''}
                                            ${(idx + 1) % 7 === 0 ? 'border-r-0' : ''} 
                                        `}
                                    >
                                        {/* Day Number Header */}
                                        <div className="flex justify-between items-start mb-1 px-1">
                                            <span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full
                                                ${isToday 
                                                    ? 'bg-teal-custom text-white shadow-sm' 
                                                    : (isCurrentMonth ? 'text-text-secondary dark:text-slate-300' : '')
                                                }
                                            `}>
                                                {format(day, 'd')}
                                            </span>
                                        </div>
                                        
                                        {/* Tasks List */}
                                        <div className="space-y-1 mt-1 overflow-hidden px-1">
                                            {tasksForDay.map((t, i) => {
                                                const isPast = isBefore(day, today) && !isSameDay(day, today);
                                                return (
                                                    <button
                                                        key={`${t.task.id}-${i}`}
                                                        onClick={() => onTaskClick(t.task)}
                                                        className={`w-full text-left text-[10px] px-2 py-1 rounded shadow-sm truncate transition-all group flex items-center justify-between
                                                            ${getStatusColorClass(t.task.status, isPast)}
                                                            ${t.isVirtual ? 'opacity-90' : ''}
                                                        `}
                                                        title={`${t.task.title} (${t.task.status})`}
                                                    >
                                                        <div className="truncate flex-1">
                                                            {t.isVirtual && <span className="mr-1 opacity-70">↻</span>}
                                                            <span className="font-medium">{t.task.title}</span>
                                                        </div>
                                                        <DynamicIcon name="PencilIcon" className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity ml-1 flex-shrink-0" />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderYearView = () => {
        const months = Array.from({ length: 12 }, (_, i) => i);

        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4 overflow-y-auto h-full border border-gray-200 dark:border-dark-border rounded-b-lg border-t-0 bg-white dark:bg-dark-card-bg">
                {months.map(monthIdx => {
                    const monthDate = setMonth(currentDate, monthIdx);
                    const mStart = startOfMonth(monthDate);
                    const mEnd = endOfMonth(monthDate);
                    const startDay = mStart.getDay(); // 0 (Sun) to 6 (Sat)
                    const padding = startDay === 0 ? 6 : startDay - 1; // Convert to Mon=0 .. Sun=6 for CSS Grid 
                    const daysInMonth = eachDayOfInterval({ start: mStart, end: mEnd });

                    return (
                        <div 
                            key={monthIdx} 
                            className="bg-white dark:bg-dark-card-bg border border-gray-200 dark:border-dark-border rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer"
                            onClick={() => {
                                setCurrentDate(monthDate);
                                setViewMode('month');
                            }}
                        >
                            <h3 className="text-sm font-bold text-text-main dark:text-dark-text-main mb-2 capitalize text-center">
                                {format(monthDate, 'LLLL', { locale: ru })}
                            </h3>
                            <div className="grid grid-cols-7 gap-1 text-center">
                                {['П', 'В', 'С', 'Ч', 'П', 'С', 'В'].map(d => (
                                    <div key={d} className="text-[10px] text-gray-400 dark:text-slate-500">{d}</div>
                                ))}
                                {Array.from({ length: padding }).map((_, i) => <div key={`pad-${i}`} />)}
                                {daysInMonth.map(day => {
                                    const dayTasks = yearTasks.filter(t => isSameDay(t.date, day));
                                    const isToday = isSameDay(day, today);
                                    const hasTask = dayTasks.length > 0;
                                    
                                    // Determine dot color based on priority (Overdue > Completed > Planned)
                                    let dotColor = '';
                                    if (hasTask) {
                                        // Priority: Overdue -> In Progress -> Scheduled -> Completed
                                        if (dayTasks.some(t => t.task.status === MaintenanceStatus.Overdue)) dotColor = getDotColorClass(MaintenanceStatus.Overdue);
                                        else if (dayTasks.some(t => t.task.status === MaintenanceStatus.InProgress)) dotColor = getDotColorClass(MaintenanceStatus.InProgress);
                                        else if (dayTasks.some(t => t.task.status === MaintenanceStatus.Scheduled)) dotColor = getDotColorClass(MaintenanceStatus.Scheduled);
                                        else dotColor = getDotColorClass(MaintenanceStatus.Completed);
                                    }

                                    return (
                                        <div key={day.toISOString()} className="flex flex-col items-center h-6 justify-center relative">
                                            <span className={`text-[10px] w-5 h-5 flex items-center justify-center rounded-full
                                                ${isToday ? 'bg-teal-custom text-white font-bold' : 'text-text-main dark:text-slate-300'}
                                                ${hasTask && !isToday ? 'font-semibold bg-gray-50 dark:bg-slate-700' : ''}
                                            `}>
                                                {format(day, 'd')}
                                            </span>
                                            {hasTask && (
                                                <span className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${dotColor}`}></span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-[calc(100vh-200px)]">
            {/* Calendar Controls */}
            <div className="p-3 border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-slate-800 rounded-t-lg flex items-center justify-between flex-wrap gap-y-2">
                <div className="flex items-center space-x-4">
                    <h2 className="text-lg font-bold text-text-main dark:text-dark-text-main capitalize min-w-[150px]">
                        {viewMode === 'month' 
                            ? format(currentDate, 'LLLL yyyy', { locale: ru })
                            : format(currentDate, 'yyyy', { locale: ru })
                        }
                    </h2>
                    <div className="flex bg-white dark:bg-dark-card-bg rounded border dark:border-slate-600 p-0.5">
                        <button 
                            onClick={() => setViewMode('month')} 
                            className={`px-3 py-1 text-xs font-medium rounded transition-all ${viewMode === 'month' ? 'bg-teal-custom text-white shadow-sm' : 'text-text-secondary hover:text-text-main'}`}
                        >
                            Месяц
                        </button>
                        <button 
                            onClick={() => setViewMode('year')} 
                            className={`px-3 py-1 text-xs font-medium rounded transition-all ${viewMode === 'year' ? 'bg-teal-custom text-white shadow-sm' : 'text-text-secondary hover:text-text-main'}`}
                        >
                            Год
                        </button>
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <div className="hidden lg:flex items-center space-x-2 text-xs">
                        <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-blue-500 mr-1"></span>План</div>
                        <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-orange-500 mr-1"></span>В работе</div>
                        <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span>Готово</div>
                        <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span>Просрочено</div>
                    </div>
                    <div className="h-4 w-px bg-gray-300 mx-2 hidden lg:block"></div>
                    <div className="flex items-center space-x-1">
                        <button onClick={prevPeriod} className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-700 rounded text-text-secondary">
                            <DynamicIcon name="ChevronDownIcon" className="w-4 h-4 transform rotate-90" />
                        </button>
                        <button onClick={() => setCurrentDate(new Date())} className="px-2 py-1 text-xs border dark:border-slate-600 rounded hover:bg-white dark:hover:bg-slate-700 text-text-main dark:text-dark-text-main bg-white dark:bg-dark-card-bg">
                            Сегодня
                        </button>
                        <button onClick={nextPeriod} className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-700 rounded text-text-secondary">
                            <DynamicIcon name="ChevronDownIcon" className="w-4 h-4 transform -rotate-90" />
                        </button>
                    </div>
                </div>
            </div>

            {viewMode === 'month' ? renderMonthView() : renderYearView()}
        </div>
    );
};

export default MaintenanceCalendar;
