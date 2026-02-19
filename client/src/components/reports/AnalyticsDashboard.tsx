
import * as React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList } from 'recharts';
import { KpiData, ChartDataItem } from '../../types';
import * as api from '../../services/api';
import DynamicIcon from '../icons';
import KpiCard from './KpiCard';
import { useAuth } from '../../contexts/AuthContext';
import ChartTooltip from '../ChartTooltip';
import DatePickerInput from '../DatePickerInput';
import { startOfMonth, endOfMonth, format } from 'date-fns';
import { loadCyrillicFont } from '../../utils/pdfExporter'; // Import font loader

const AnalyticsDashboard: React.FC = () => {
    const { theme, companyName } = useAuth();
    const [isLoading, setIsLoading] = React.useState(true);
    const [isExporting, setIsExporting] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [kpiData, setKpiData] = React.useState<KpiData | null>(null);
    const [categoryData, setCategoryData] = React.useState<ChartDataItem[]>([]);
    const [dynamicsData, setDynamicsData] = React.useState<any[]>([]);
    const [initiatorData, setInitiatorData] = React.useState<ChartDataItem[]>([]);
    const [departmentData, setDepartmentData] = React.useState<ChartDataItem[]>([]);
    
    // PDF Configuration State
    const [isConfigOpen, setIsConfigOpen] = React.useState(false);
    const [pdfSections, setPdfSections] = React.useState({
        kpi: true,
        dynamics: true,
        categories: true,
        initiators: true,
        departments: true
    });
    
    const dashboardRef = React.useRef<HTMLDivElement>(null);
    const configMenuRef = React.useRef<HTMLDivElement>(null);

    // Initialize with current month range
    const [dateRange, setDateRange] = React.useState<[Date | null, Date | null]>([
        startOfMonth(new Date()),
        endOfMonth(new Date())
    ]);
    const [startDate, endDate] = dateRange;

    const [accentColor, setAccentColor] = React.useState('#0176d3');

    // Effect to get the computed accent color for charts
    React.useEffect(() => {
        const dummyEl = document.createElement('div');
        dummyEl.style.color = 'hsl(var(--color-accent))';
        document.body.appendChild(dummyEl);
        const computedColor = window.getComputedStyle(dummyEl).color;
        document.body.removeChild(dummyEl);
        setAccentColor(computedColor);
    }, [theme]);

    React.useEffect(() => {
        const fetchData = async () => {
            if (!startDate || !endDate) return;

            setIsLoading(true);
            setError(null);
            try {
                const [kpis, categories, dynamics, initiators, departments] = await Promise.all([
                    api.getRequestsKpi(startDate, endDate),
                    api.getRequestCountByCategory(startDate, endDate),
                    api.getRequestDynamics(startDate, endDate),
                    api.getTopInitiators(startDate, endDate),
                    api.getRequestsByDepartment(startDate, endDate)
                ]);
                setKpiData(kpis);
                setCategoryData(categories);
                setDynamicsData(dynamics);
                setInitiatorData(initiators);
                setDepartmentData(departments);
            } catch (err) {
                console.error("Failed to load analytics data", err);
                setError("Не удалось загрузить аналитические данные.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [startDate, endDate]);

    // Close config menu on outside click
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (configMenuRef.current && !configMenuRef.current.contains(event.target as Node)) {
                setIsConfigOpen(false);
            }
        };
        if (isConfigOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isConfigOpen]);

    const handleExportPdf = async () => {
        if (!dashboardRef.current) return;
        setIsExporting(true);
        setIsConfigOpen(false); // Close menu if open

        try {
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = (await import('jspdf')).default;

            // Capture the dashboard
            const canvas = await html2canvas(dashboardRef.current, {
                scale: 2, // Improve quality
                useCORS: true,
                backgroundColor: theme === 'dark' ? '#0F172A' : '#F8FAFC',
                ignoreElements: (element) => {
                    // Always ignore controls/buttons
                    if (element.classList.contains('no-print')) return true;
                    
                    // Conditionally ignore sections based on state
                    if (element.id === 'section-kpi' && !pdfSections.kpi) return true;
                    if (element.id === 'section-dynamics' && !pdfSections.dynamics) return true;
                    if (element.id === 'section-categories' && !pdfSections.categories) return true;
                    if (element.id === 'section-initiators' && !pdfSections.initiators) return true;
                    if (element.id === 'section-departments' && !pdfSections.departments) return true;
                    
                    return false;
                }
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape
            
            // Load Cyrillic font before writing text
            await loadCyrillicFont(pdf);

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 10;

            // Add Header
            pdf.setFontSize(18);
            pdf.setTextColor(40);
            pdf.text(`Аналитический отчет: ${companyName}`, margin, margin + 5);
            
            pdf.setFontSize(10);
            pdf.setTextColor(100);
            const dateStr = `Период: ${startDate ? format(startDate, 'dd.MM.yyyy') : '...'} - ${endDate ? format(endDate, 'dd.MM.yyyy') : '...'}`;
            pdf.text(dateStr, margin, margin + 12);

            // Add Image
            const imgProps = pdf.getImageProperties(imgData);
            const contentWidth = pageWidth - (margin * 2);
            const contentHeight = (imgProps.height * contentWidth) / imgProps.width;
            
            // If content is taller than page, scale it down
            let finalWidth = contentWidth;
            let finalHeight = contentHeight;
            const availableHeight = pageHeight - (margin * 3) - 15; // Header space

            if (contentHeight > availableHeight) {
                const ratio = availableHeight / contentHeight;
                finalHeight = availableHeight;
                finalWidth = contentWidth * ratio;
            }

            // Center image horizontally if scaled down
            const xPos = margin + (contentWidth - finalWidth) / 2;

            pdf.addImage(imgData, 'PNG', xPos, margin + 20, finalWidth, finalHeight);
            
            // Footer
            pdf.setFontSize(8);
            pdf.setTextColor(150);
            pdf.text(`Сформировано: ${format(new Date(), 'dd.MM.yyyy HH:mm')}`, pageWidth - margin, pageHeight - 5, { align: 'right' });

            pdf.save(`analytics_report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);

        } catch (error) {
            console.error("PDF Export failed", error);
            alert("Ошибка при экспорте PDF");
        } finally {
            setIsExporting(false);
        }
    };

    const isDark = theme === 'dark';
    const tickFill = isDark ? '#94A3B8' : '#64748B';
    const gridStroke = isDark ? '#334155' : '#E5E7EB';
    const legendColor = isDark ? '#E2E8F0' : '#64748B';
    const labelColor = isDark ? '#E2E8F0' : '#1E293B';

    const totalCreated = React.useMemo(() => dynamicsData.reduce((acc, curr) => acc + curr.created, 0), [dynamicsData]);
    const totalClosed = React.useMemo(() => dynamicsData.reduce((acc, curr) => acc + curr.closed, 0), [dynamicsData]);


    if (isLoading) {
        return <div className="text-center py-10"><DynamicIcon name="CogIcon" className="w-8 h-8 mx-auto animate-spin text-gray-400" /></div>;
    }

    if (error) {
        return <div className="text-center py-10 text-red-500">{error}</div>;
    }

    const COLORS = [accentColor, '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#8B5CF6', '#14B8A6'];

    // Custom Label Renderer for Pie Chart (Percentages)
    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
        const RADIAN = Math.PI / 180;
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);
      
        if (percent < 0.05) return null;

        return (
          <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="bold">
            {`${(percent * 100).toFixed(0)}%`}
          </text>
        );
    };

    return (
        <div className="space-y-6" ref={dashboardRef}>
             <div className="bg-white dark:bg-dark-card-bg p-4 rounded-lg shadow-md border dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-2 text-text-secondary dark:text-dark-text-secondary">
                    <DynamicIcon name="FilterIcon" className="w-5 h-5" />
                    <span className="font-medium text-sm">Период аналитики:</span>
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto relative no-print">
                    <div className="w-full sm:w-64">
                        <DatePickerInput 
                            startDate={startDate} 
                            endDate={endDate} 
                            onChange={(update: [Date | null, Date | null]) => setDateRange(update)}
                            selectsRange
                            isClearable={false} // Force a range to always exist for valid charts
                            placeholderText="Выберите период"
                        />
                    </div>
                    
                    {/* Settings Dropdown Trigger */}
                    <div className="relative" ref={configMenuRef}>
                        <button
                            onClick={() => setIsConfigOpen(!isConfigOpen)}
                            className={`flex items-center justify-center p-2 rounded-lg border border-gray-300 dark:border-dark-border transition-colors ${isConfigOpen ? 'bg-gray-100 dark:bg-slate-700 text-teal-custom' : 'bg-white dark:bg-dark-hover-bg text-text-secondary hover:text-text-main'}`}
                            title="Настройки экспорта"
                        >
                            <DynamicIcon name="CogIcon" className="w-5 h-5" />
                        </button>

                        {isConfigOpen && (
                            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-dark-card-bg rounded-lg shadow-xl ring-1 ring-black ring-opacity-5 z-50 p-2 animate-scale-in border border-gray-100 dark:border-slate-600">
                                <p className="text-xs font-semibold text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider px-2 py-1 mb-1">
                                    Включить в отчет
                                </p>
                                <div className="space-y-1">
                                    <label className="flex items-center px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                                        <input type="checkbox" checked={pdfSections.kpi} onChange={(e) => setPdfSections(p => ({...p, kpi: e.target.checked}))} className="rounded text-teal-custom focus:ring-teal-custom" />
                                        <span className="ml-2 text-sm text-text-main dark:text-dark-text-main">KPI Карточки</span>
                                    </label>
                                    <label className="flex items-center px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                                        <input type="checkbox" checked={pdfSections.dynamics} onChange={(e) => setPdfSections(p => ({...p, dynamics: e.target.checked}))} className="rounded text-teal-custom focus:ring-teal-custom" />
                                        <span className="ml-2 text-sm text-text-main dark:text-dark-text-main">Динамика заявок</span>
                                    </label>
                                    <label className="flex items-center px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                                        <input type="checkbox" checked={pdfSections.categories} onChange={(e) => setPdfSections(p => ({...p, categories: e.target.checked}))} className="rounded text-teal-custom focus:ring-teal-custom" />
                                        <span className="ml-2 text-sm text-text-main dark:text-dark-text-main">Категории</span>
                                    </label>
                                    <label className="flex items-center px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                                        <input type="checkbox" checked={pdfSections.initiators} onChange={(e) => setPdfSections(p => ({...p, initiators: e.target.checked}))} className="rounded text-teal-custom focus:ring-teal-custom" />
                                        <span className="ml-2 text-sm text-text-main dark:text-dark-text-main">Топ Инициаторов</span>
                                    </label>
                                    <label className="flex items-center px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                                        <input type="checkbox" checked={pdfSections.departments} onChange={(e) => setPdfSections(p => ({...p, departments: e.target.checked}))} className="rounded text-teal-custom focus:ring-teal-custom" />
                                        <span className="ml-2 text-sm text-text-main dark:text-dark-text-main">Отделы</span>
                                    </label>
                                </div>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={handleExportPdf} 
                        disabled={isExporting}
                        className="flex items-center justify-center px-4 py-2 bg-teal-custom text-white rounded-lg hover:bg-teal-hover transition-colors shadow-sm whitespace-nowrap disabled:opacity-50"
                    >
                        {isExporting ? <DynamicIcon name="CogIcon" className="w-5 h-5 animate-spin" /> : <DynamicIcon name="DocumentDuplicateIcon" className="w-5 h-5" />}
                        <span className="ml-2 hidden sm:inline">{isExporting ? 'Экспорт...' : 'Экспорт PDF'}</span>
                    </button>
                </div>
            </div>
            
            <div id="section-kpi" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard icon="ClockIcon" title="Среднее время решения" value={kpiData?.avgResolutionTime || 'N/A'} />
                <KpiCard icon="FireIcon" title="Пик обращений" value={kpiData?.peakHour || 'N/A'} />
                <KpiCard icon="CheckCircleIcon" title="Решено с первого раза (FCR)" value={`${kpiData?.firstContactResolution || 0}%`} />
                <KpiCard icon="UserCircleIcon" title="Самый загруженный специалист" value={kpiData?.topPerformer || 'N/A'} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div id="section-dynamics" className="lg:col-span-3 bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
                        <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main">Динамика заявок</h3>
                        <div className="flex flex-wrap gap-3 text-sm">
                            <div className="flex items-center px-3 py-1 bg-gray-50 dark:bg-slate-800 rounded-full border dark:border-slate-700">
                                <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: accentColor }}></span>
                                <span className="text-text-secondary dark:text-dark-text-secondary mr-2">Создано:</span>
                                <span className="font-bold text-text-main dark:text-dark-text-main">{totalCreated}</span>
                            </div>
                            <div className="flex items-center px-3 py-1 bg-gray-50 dark:bg-slate-800 rounded-full border dark:border-slate-700">
                                <span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-2"></span>
                                <span className="text-text-secondary dark:text-dark-text-secondary mr-2">Закрыто:</span>
                                <span className="font-bold text-text-main dark:text-dark-text-main">{totalClosed}</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dynamicsData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 12, fill: tickFill }} dy={5} />
                                <YAxis tick={{ fontSize: 12, fill: tickFill }} allowDecimals={false}/>
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: isDark ? '#334155' : '#F3F4F6', opacity: 0.4 }} />
                                <Legend wrapperStyle={{ color: legendColor }} />
                                {/* Removed fixed barSize to allow auto-scaling for long periods */}
                                <Bar dataKey="created" name="Создано" fill={accentColor} radius={[4, 4, 0, 0]}>
                                    <LabelList 
                                        dataKey="created" 
                                        position="top" 
                                        style={{ fill: labelColor, fontSize: 10, fontWeight: 'bold' }} 
                                    />
                                </Bar>
                                <Bar dataKey="closed" name="Закрыто" fill="#10B981" radius={[4, 4, 0, 0]}>
                                    <LabelList 
                                        dataKey="closed" 
                                        position="top" 
                                        style={{ fill: labelColor, fontSize: 10, fontWeight: 'bold' }} 
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div id="section-categories" className="lg:col-span-2 bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                    <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main mb-4">Категории заявок</h3>
                     <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" tick={{ fontSize: 12, fill: tickFill }} hide />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    width={100}
                                    tick={{ fontSize: 11, fill: tickFill }}
                                />
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: isDark ? '#334155' : '#F3F4F6', opacity: 0.4 }} />
                                <Bar dataKey="value" name="Количество" fill={accentColor} radius={[0, 4, 4, 0]}>
                                    <LabelList 
                                        dataKey="value" 
                                        position="right" 
                                        style={{ fill: labelColor, fontSize: 12, fontWeight: 'bold' }} 
                                    />
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div id="section-initiators" className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                    <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main mb-4">Топ-5 Активных инициаторов</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={initiatorData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                                <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 11, fill: tickFill }} interval={0} dy={5} />
                                <YAxis tick={{ fontSize: 12, fill: tickFill }} allowDecimals={false} />
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: isDark ? '#334155' : '#F3F4F6', opacity: 0.4 }} />
                                <Bar dataKey="value" name="Заявок" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={40}>
                                     <LabelList 
                                        dataKey="value" 
                                        position="top" 
                                        style={{ fill: labelColor, fontSize: 11 }} 
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div id="section-departments" className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                    <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main mb-4">Заявки по отделам</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={departmentData} 
                                    cx="50%" 
                                    cy="50%" 
                                    innerRadius={50} 
                                    outerRadius={80} 
                                    fill="#8884d8" 
                                    paddingAngle={2} 
                                    dataKey="value" 
                                    nameKey="name"
                                    label={renderCustomizedLabel}
                                    labelLine={false}
                                >
                                    {departmentData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<ChartTooltip />} />
                                <Legend 
                                    layout="vertical" 
                                    verticalAlign="middle" 
                                    align="right"
                                    iconSize={10} 
                                    wrapperStyle={{ fontSize: '11px', color: legendColor }} 
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
