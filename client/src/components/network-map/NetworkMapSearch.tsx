
import * as React from 'react';
import { MapElement } from '../../types/networkMapTypes';
import { EquipmentItem } from '../../types';
import DynamicIcon from '../icons';
import StyledInput from '../forms/StyledInput';

interface NetworkMapSearchProps {
    elements: MapElement[];
    equipmentList: EquipmentItem[];
    onSelect: (elementId: string) => void;
}

const NetworkMapSearch: React.FC<NetworkMapSearchProps> = ({ elements, equipmentList, onSelect }) => {
    const [query, setQuery] = React.useState('');
    const [isOpen, setIsOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    // Create a lookup map for equipment for fast access
    const equipMap = React.useMemo(() => {
        const map = new Map<string, EquipmentItem>();
        equipmentList.forEach(eq => map.set(eq.id, eq));
        return map;
    }, [equipmentList]);

    const filteredResults = React.useMemo(() => {
        if (!query || query.length < 2) return [];
        const lowerQuery = query.toLowerCase();

        return elements.map(el => {
            const linkedEquip = el.linkedEquipmentId ? equipMap.get(el.linkedEquipmentId) : null;
            
            // Check matches
            const matchLabel = el.label.toLowerCase().includes(lowerQuery);
            const matchSerial = linkedEquip?.equipment_serial_number?.toLowerCase().includes(lowerQuery);
            const matchInv = linkedEquip?.equipment_inv_number?.toLowerCase().includes(lowerQuery);

            if (matchLabel || matchSerial || matchInv) {
                return {
                    element: el,
                    equipment: linkedEquip,
                    matchType: matchSerial ? 'Серийный №' : matchInv ? 'Инв. №' : 'Название'
                };
            }
            return null;
        }).filter(item => item !== null) as { element: MapElement, equipment: EquipmentItem | null, matchType: string }[];
    }, [query, elements, equipMap]);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (id: string) => {
        onSelect(id);
        setIsOpen(false);
        setQuery('');
    };

    return (
        <div ref={containerRef} className="absolute top-4 left-4 z-20 w-72">
            <div className="relative shadow-md rounded-lg">
                <StyledInput 
                    placeholder="Поиск (Название, S/N, Инв №)..." 
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    className="pl-9 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border-gray-200 dark:border-slate-600"
                />
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <DynamicIcon name="SearchIcon" className="w-4 h-4 text-gray-400" />
                </div>
            </div>

            {isOpen && query.length >= 2 && (
                <div className="absolute mt-1 w-full bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-100 dark:border-slate-700 max-h-80 overflow-y-auto">
                    {filteredResults.length > 0 ? (
                        <ul className="py-1">
                            {filteredResults.map(({ element, equipment, matchType }) => (
                                <li key={element.id}>
                                    <button 
                                        onClick={() => handleSelect(element.id)}
                                        className="w-full text-left px-3 py-2 hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors flex items-center group"
                                    >
                                        <div className="p-1.5 bg-gray-100 dark:bg-slate-700 rounded mr-3 group-hover:bg-white dark:group-hover:bg-slate-600">
                                            <DynamicIcon name="MapPinIcon" className="w-4 h-4 text-teal-custom" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-medium text-text-main dark:text-dark-text-main truncate">
                                                {element.label}
                                            </div>
                                            {equipment ? (
                                                <div className="text-xs text-text-secondary dark:text-dark-text-secondary truncate">
                                                    <span className={matchType !== 'Название' ? 'text-teal-600 dark:text-teal-400 font-semibold' : ''}>
                                                        {equipment.equipment_inv_number}
                                                    </span>
                                                    <span className="mx-1">•</span>
                                                    <span className={matchType === 'Серийный №' ? 'text-teal-600 dark:text-teal-400 font-semibold' : ''}>
                                                        {equipment.equipment_serial_number}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="text-xs text-gray-400 italic">Нет привязки</div>
                                            )}
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="p-3 text-sm text-center text-text-secondary dark:text-dark-text-secondary">
                            Ничего не найдено
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NetworkMapSearch;
