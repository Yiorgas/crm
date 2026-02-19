
import * as React from 'react';
import { ReportConfig, ReportSource, ReportField, DirectoryItem, SpecialistItem, RequestStatus, EquipmentItemStatus, ConsumableStatus } from '../../types';
import * as api from '../../services/api';
import DynamicIcon from '../icons';
import DatePickerInput from '../DatePickerInput';
import ReportTable from './ReportTable';
import { exportToCsv } from '../../utils/csvExporter';
import StyledSelect from '../forms/StyledSelect';
import { exportToPdf } from '../../utils/pdfExporter';

const reportSources: { key: ReportSource; label: string }[] = [
    { key: 'requests', label: 'Заявки' },
    { key: 'equipment', label: 'Оборудование' },
    { key: 'consumables', label: 'Расходники' },
];

const requestFields: ReportField[] = [
    { key: 'request_number', label: 'Номер заявки' }, { key: 'request_theme', label: 'Тема' },
    { key: 'initiator_name', label: 'Инициатор' }, { key: 'specialist_name', label: 'Специалист' },
    { key: 'category_name', label: 'Категория' }, { key: 'priority_name', label: 'Приоритет' },
    { key: 'status_name', label: 'Статус' }, { key: 'request_created_at', label: 'Дата создания' },
    { key: 'request_closed_at', label: 'Дата закрытия' }, { key: 'request_description', label: 'Описание' },
];

const equipmentFields: ReportField[] = [
    { key: 'equipment_inv_number', label: 'Инв. номер' }, { key: 'equipment_name', label: 'Наименование' },
    { key: 'type_name', label: 'Тип' }, { key: 'status_name', label: 'Статус' },
    { key: 'location_name', label: 'Местоположение' }, { key: 'responsible_person_name', label: 'Ответственный' },
    { key: 'equipment_added_at', label: 'Дата добавления' }, { key: 'equipment_serial_number', label: 'Серийный номер' },
];

const consumableFields: ReportField[] = [
    { key: 'consumable_name', label: 'Наименование' }, { key: 'type_name', label: 'Тип' },
    { key: 'consumable_quantity', label: 'Количество' }, { key: 'consumable_unit', label: 'Ед. изм.' },
    { key: 'consumable_min_stock', label: 'Мин. остаток' }, { key: 'consumable_status', label: 'Статус' },
    { key: 'location_name', label: 'Местоположение' }, { key: 'consumable_last_update_at', label: 'Последнее обновление' },
];

const FIELD_DEFINITIONS: Record<ReportSource, ReportField[]> = {
    requests: requestFields,
    equipment: equipmentFields,
    consumables: consumableFields,
};

const INITIAL_FILTERS: Record<ReportSource, any> = {
    requests: {
        status: 'Все', priority: 'Все', specialist: 'Все', creationDateFrom: null, creationDateTo: null,
    },
    equipment: {
        status: 'Все', type: 'Все', location: 'Все', addedDateFrom: null, addedDateTo: null,
    },
    consumables: {
        status: 'Все', type: 'Все', location: 'Все', lastUpdateDateFrom: null, lastUpdateDateTo: null,
    },
};

// Default fields selection configuration
const DEFAULT_REQUEST_FIELDS = [
    'request_number',
    'request_theme',
    'initiator_name',
    'category_name',
    'status_name',
    'request_created_at',
    'request_closed_at'
];

const DEFAULT_FIELDS: Record<ReportSource, string[]> = {
    requests: DEFAULT_REQUEST_FIELDS,
    equipment: equipmentFields.slice(0, 6).map(f => f.key), // Default: First 6 fields
    consumables: consumableFields.slice(0, 6).map(f => f.key), // Default: First 6 fields
};

const ReportConstructor: React.FC = () => {
    const [config, setConfig] = React.useState<ReportConfig>({
        source: 'requests',
        fields: DEFAULT_FIELDS.requests,
        filters: INITIAL_FILTERS.requests,
    });
    const [reportData, setReportData] = React.useState<any[] | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isExportingPdf, setIsExportingPdf] = React.useState(false);
    const [directories, setDirectories] = React.useState<{
        requestStatuses: DirectoryItem[];
        requestPriorities: DirectoryItem[];
        equipmentTypes: DirectoryItem[];
        equipmentStatuses: DirectoryItem[];
        consumableTypes: DirectoryItem[];
        consumableStatuses: DirectoryItem[];
        locations: DirectoryItem[];
        specialists: SpecialistItem[];
    }>({
        requestStatuses: [], requestPriorities: [], equipmentTypes: [], equipmentStatuses: [],
        consumableTypes: [], consumableStatuses: [], locations: [], specialists: [],
    });

    React.useEffect(() => {
        const fetchFilterData = async () => {
            const [fetchedDirectories, specialists] = await Promise.all([
                api.getDirectories(),
                api.getSpecialists(),
            ]);
            setDirectories({
                requestStatuses: fetchedDirectories.requestStatuses.filter(s => s.name !== RequestStatus.Archived),
                requestPriorities: fetchedDirectories.requestPriorities,
                equipmentTypes: fetchedDirectories.equipmentTypes,
                equipmentStatuses: fetchedDirectories.equipmentStatuses.filter(s => s.name !== EquipmentItemStatus.Archived),
                consumableTypes: fetchedDirectories.consumableTypes,
                consumableStatuses: fetchedDirectories.consumableStatuses.filter(s => s.name !== ConsumableStatus.Archived),
                locations: fetchedDirectories.locations,
                specialists: specialists.filter(s => s.specialist_role !== 'Гость'),
            });
        };
        fetchFilterData();
    }, []);

    const handleSourceChange = (newSource: ReportSource) => {
        setConfig({
            source: newSource,
            fields: newSource === 'requests' ? DEFAULT_REQUEST_FIELDS : DEFAULT_FIELDS[newSource],
            filters: INITIAL_FILTERS[newSource]
        });
        setReportData(null);
    };

    const handleFieldChange = (fieldKey: string) => {
        setConfig(prev => {
            const newFields = prev.fields.includes(fieldKey)
                ? prev.fields.filter(f => f !== fieldKey)
                : [...prev.fields, fieldKey];
            return { ...prev, fields: newFields };
        });
    };

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setConfig(prev => ({ ...prev, filters: { ...prev.filters, [name]: value } }));
    };

    const handleDateChange = (name: string, dates: [Date | null, Date | null] | null) => {
        const [start, end] = dates || [null, null];
        setConfig(prev => ({
            ...prev,
            filters: { ...prev.filters, [`${name}From`]: start, [`${name}To`]: end }
        }));
    };

    const handleGenerateReport = async () => {
        setIsLoading(true);
        setReportData(null);
        try {
            const data = await api.generateReport(config);
            setReportData(data);
        } catch (error) {
            console.error("Failed to generate report", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleExportCsv = () => {
        if (!reportData || reportData.length === 0) return;
        
        const fieldDefinitions = FIELD_DEFINITIONS[config.source];
        const headers = config.fields.reduce((acc, key) => {
            const field = fieldDefinitions.find(f => f.key === key);
            if (field) acc[key] = field.label;
            return acc;
        }, {} as Record<string, string>);

        exportToCsv(reportData, headers, `report_${config.source}_${new Date().toISOString().split('T')[0]}`);
    };

    const handleExportPdf = async () => {
        if (!reportData || reportData.length === 0) return;
        
        setIsExportingPdf(true);
        try {
            const fieldDefinitions = FIELD_DEFINITIONS[config.source];
            const headers = config.fields.reduce((acc, key) => {
                const field = fieldDefinitions.find(f => f.key === key);
                if (field) acc[key] = field.label;
                return acc;
            }, {} as Record<string, string>);
    
            const sourceLabel = reportSources.find(s => s.key === config.source)?.label || 'Отчет';
            const title = `Отчет по "${sourceLabel}"`;
            const filename = `report_${config.source}_${new Date().toISOString().split('T')[0]}`;
            
            await exportToPdf(reportData, headers, config, filename, title);
        } catch (error) {
            console.error("Failed to export PDF:", error);
        } finally {
            setIsExportingPdf(false);
        }
    };

    const currentFields = FIELD_DEFINITIONS[config.source];

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main mb-4 border-b dark:border-dark-border pb-3">Шаг 1: Выберите источник данных</h3>
                <StyledSelect 
                    value={config.source} 
                    onChange={(e) => handleSourceChange(e.target.value as ReportSource)}
                >
                    {reportSources.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                </StyledSelect>
            </div>

            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main mb-4 border-b dark:border-dark-border pb-3">Шаг 2: Выберите поля для отчета</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {currentFields.map(field => (
                        <label key={field.key} className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={config.fields.includes(field.key)}
                                onChange={() => handleFieldChange(field.key)}
                                className="form-checkbox h-4 w-4 rounded bg-white dark:bg-dark-card-bg border-2 border-gray-400 dark:border-slate-500 text-teal-custom checked:bg-teal-custom checked:border-transparent focus:ring-teal-custom focus:ring-offset-2"
                            />
                            <span className="text-sm text-text-main dark:text-dark-text-main">{field.label}</span>
                        </label>
                    ))}
                </div>
            </div>
            
            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main mb-4 border-b dark:border-dark-border pb-3">Шаг 3: Настройте фильтры</h3>
                {config.source === 'requests' && (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <StyledSelect name="status" value={config.filters.status} onChange={handleFilterChange}><option value="Все">Все статусы</option>{directories.requestStatuses.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</StyledSelect>
                         <StyledSelect name="priority" value={config.filters.priority} onChange={handleFilterChange}><option value="Все">Все приоритеты</option>{directories.requestPriorities.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}</StyledSelect>
                         <StyledSelect name="specialist" value={config.filters.specialist} onChange={handleFilterChange}><option value="Все">Все специалисты</option>{directories.specialists.map(s => <option key={s.id} value={s.specialist_name}>{s.specialist_name}</option>)}</StyledSelect>
                         <div className="md:col-span-3"><DatePickerInput startDate={config.filters.creationDateFrom} endDate={config.filters.creationDateTo} onChange={(dates: any) => handleDateChange('creationDate', dates)} placeholderText="Период создания" isClearable selectsRange/></div>
                    </div>
                )}
                {config.source === 'equipment' && (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <StyledSelect name="status" value={config.filters.status} onChange={handleFilterChange}><option value="Все">Все статусы</option>{directories.equipmentStatuses.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</StyledSelect>
                         <StyledSelect name="type" value={config.filters.type} onChange={handleFilterChange}><option value="Все">Все типы</option>{directories.equipmentTypes.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}</StyledSelect>
                         <StyledSelect name="location" value={config.filters.location} onChange={handleFilterChange}><option value="Все">Все местоположения</option>{directories.locations.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}</StyledSelect>
                         <div className="md:col-span-3"><DatePickerInput startDate={config.filters.addedDateFrom} endDate={config.filters.addedDateTo} onChange={(dates: any) => handleDateChange('addedDate', dates)} placeholderText="Период добавления" isClearable selectsRange/></div>
                    </div>
                )}
                {config.source === 'consumables' && (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <StyledSelect name="status" value={config.filters.status} onChange={handleFilterChange}><option value="Все">Все статусы</option>{directories.consumableStatuses.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</StyledSelect>
                         <StyledSelect name="type" value={config.filters.type} onChange={handleFilterChange}><option value="Все">Все типы</option>{directories.consumableTypes.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}</StyledSelect>
                         <StyledSelect name="location" value={config.filters.location} onChange={handleFilterChange}><option value="Все">Все местоположения</option>{directories.locations.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}</StyledSelect>
                         <div className="md:col-span-3"><DatePickerInput startDate={config.filters.lastUpdateDateFrom} endDate={config.filters.lastUpdateDateTo} onChange={(dates: any) => handleDateChange('lastUpdateDate', dates)} placeholderText="Период обновления" isClearable selectsRange/></div>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-end gap-3">
                <button onClick={handleGenerateReport} disabled={isLoading || config.fields.length === 0} className="flex items-center space-x-2 px-6 py-2.5 text-sm font-medium rounded-lg transition-colors bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50 shadow hover:shadow-md">
                    {isLoading ? <DynamicIcon name="CogIcon" className="w-5 h-5 animate-spin" /> : <DynamicIcon name="RequestsIcon" className="w-5 h-5" />}
                    <span>{isLoading ? 'Формирование...' : 'Сформировать отчет'}</span>
                </button>
                <button onClick={handleExportPdf} disabled={!reportData || reportData.length === 0 || isExportingPdf} className="flex items-center space-x-2 px-6 py-2.5 text-sm font-medium rounded-lg transition-colors border border-gray-300 dark:border-dark-border text-text-main dark:text-dark-text-main hover:bg-gray-50 dark:hover:bg-dark-hover-bg disabled:opacity-50">
                    {isExportingPdf ? <DynamicIcon name="CogIcon" className="w-5 h-5 animate-spin" /> : <DynamicIcon name="DocumentDuplicateIcon" className="w-5 h-5" />}
                    <span>{isExportingPdf ? 'Экспорт...' : 'Экспорт в PDF'}</span>
                </button>
                 <button onClick={handleExportCsv} disabled={!reportData || reportData.length === 0} className="flex items-center space-x-2 px-6 py-2.5 text-sm font-medium rounded-lg transition-colors border border-gray-300 dark:border-dark-border text-text-main dark:text-dark-text-main hover:bg-gray-50 dark:hover:bg-dark-hover-bg disabled:opacity-50">
                    <DynamicIcon name="TableCellsIcon" className="w-5 h-5" />
                    <span>Экспорт в CSV</span>
                </button>
            </div>

            {reportData && (
                <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border">
                    <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main mb-4">Предпросмотр отчета ({reportData.length} записей)</h3>
                    <ReportTable 
                        data={reportData} 
                        columns={config.fields.map(key => ({
                            key,
                            header: currentFields.find(f => f.key === key)?.label || key
                        }))}
                    />
                </div>
            )}
            {!reportData && !isLoading && (
                 <div className="text-center py-10 px-6 bg-white dark:bg-dark-card-bg rounded-lg shadow-md border border-dashed dark:border-dark-border">
                    <p className="text-text-secondary dark:text-dark-text-secondary">Здесь появится результат после формирования отчета.</p>
                </div>
            )}
        </div>
    );
};

export default ReportConstructor;
