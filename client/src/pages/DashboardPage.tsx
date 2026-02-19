
import * as React from 'react';
import StatsCard from '../components/StatsCard';
import SummaryPieChartCard from '../components/SummaryPieChartCard';
import * as api from '../services/api';
import { RequestStatus, EquipmentItemStatus, ConsumableStatus, SpecialistRole } from '../types';

const DashboardPage: React.FC = () => {
  const [dateRange, setDateRange] = React.useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange;

  // State for Color Maps
  const [requestColorMap, setRequestColorMap] = React.useState<Record<string, string>>({});
  const [equipmentColorMap, setEquipmentColorMap] = React.useState<Record<string, string>>({});
  const [consumablesColorMap, setConsumablesColorMap] = React.useState<Record<string, string>>({});

  // Fetch color maps once on mount
  React.useEffect(() => {
      const loadMaps = async () => {
          try {
              const [dirs, specs] = await Promise.all([api.getDirectories(), api.getSpecialists()]);
              
              // 1. Request Color Map
              const specialistColors = ['#3B82F6', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#8B5CF6', '#EF4444', '#14B8A6'];
              const reqMap: Record<string, string> = { 'Не назначен': '#6B7280' };
              
              dirs.requestCategories.forEach(c => reqMap[c.name] = c.color);
              dirs.requestStatuses.forEach(s => reqMap[s.name] = s.color);
              
              specs
                .filter(spec => spec.specialist_role !== SpecialistRole.Guest)
                .forEach((spec, index) => {
                    reqMap[spec.specialist_name] = specialistColors[index % specialistColors.length];
                });
              setRequestColorMap(reqMap);

              // 2. Equipment Color Map
              const eqMap: Record<string, string> = {};
              dirs.equipmentTypes.forEach(t => eqMap[t.name] = t.color);
              dirs.equipmentStatuses.forEach(s => eqMap[s.name] = s.color);
              dirs.locations.forEach(l => eqMap[l.name] = l.color);
              setEquipmentColorMap(eqMap);

              // 3. Consumables Color Map
              const conMap: Record<string, string> = {};
              dirs.consumableTypes.forEach(t => conMap[t.name] = t.color);
              dirs.consumableStatuses.forEach(s => conMap[s.name] = s.color);
              dirs.locations.forEach(l => conMap[l.name] = l.color);
              setConsumablesColorMap(conMap);

          } catch (error) {
              console.error("Failed to load dashboard color maps", error);
          }
      };
      loadMaps();
  }, []);

  // --- Configuration ---
  const requestGroupOptions = [
    { key: 'category', label: 'Категория' },
    { key: 'status', label: 'Статус' },
    { key: 'specialist', label: 'Специалист' },
  ];
  const requestTooltipFormatter = (value: number, name: string): [string, string] => [`${value} заявок`, name];

  const equipmentGroupOptions = [
    { key: 'type', label: 'Тип' },
    { key: 'status', label: 'Статус' },
    { key: 'location', label: 'Местоположение' },
  ];
  const equipmentTooltipFormatter = (value: number, name: string): [string, string] => [`${value} шт.`, name];
  
  const consumablesGroupOptions = [
      { key: 'type', label: 'Тип' },
      { key: 'status', label: 'Статус' },
      { key: 'location', label: 'Местоположение' },
  ];
  const consumablesTooltipFormatter = (value: number, name: string): [string, string] => [`${value} поз.`, name];

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3">
          <StatsCard 
            startDate={startDate}
            endDate={endDate}
            setDateRange={setDateRange}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <SummaryPieChartCard
            title="Заявки"
            groupOptions={requestGroupOptions}
            initialGroupBy="status"
            fetchDataFunction={api.getRequestSummary}
            colorMap={requestColorMap}
            startDate={startDate}
            endDate={endDate}
            tooltipFormatter={requestTooltipFormatter}
          />
        </div>
        <div className="lg:col-span-1">
          <SummaryPieChartCard
            title="Оборудование"
            groupOptions={equipmentGroupOptions}
            initialGroupBy="status"
            fetchDataFunction={api.getEquipmentSummary}
            colorMap={equipmentColorMap}
            startDate={startDate}
            endDate={endDate}
            tooltipFormatter={equipmentTooltipFormatter}
          />
        </div>
        <div className="lg:col-span-1">
           <SummaryPieChartCard
            title="Расходники"
            groupOptions={consumablesGroupOptions}
            initialGroupBy="status"
            fetchDataFunction={api.getConsumablesSummary}
            colorMap={consumablesColorMap}
            startDate={startDate}
            endDate={endDate}
            tooltipFormatter={consumablesTooltipFormatter}
          />
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
