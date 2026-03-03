
import * as React from 'react';
import { MapElement, NetworkMapState, Connection, LibraryItem } from '../../types/networkMapTypes';
import { EquipmentItem } from '../../types';
import StyledInput from '../forms/StyledInput';
import DynamicIcon from '../icons';
import ConfirmModal from '../ConfirmModal';

interface PanelProps {
    element: MapElement;
    state: NetworkMapState;
    libraryItems: LibraryItem[];
    equipmentList: EquipmentItem[]; // Now passed from parent
    onUpdate: (id: string, updates: Partial<MapElement>) => void;
    onDelete: (id: string) => void;
    onClose: () => void;
    onSelectElement: (id: string) => void;
    onRemoveConnection: (id: string) => void;
    onUpdateConnection: (id: string, updates: Partial<Connection>) => void;
}

const PRESET_COLORS = [
    '#9CA3AF', '#3B82F6', '#22C55E', '#EF4444', '#F97316',
    '#EAB308', '#A855F7', '#EC4899', '#14B8A6', '#1E3A5F',
    '#FFFFFF', '#111827'
];

const NetworkMapElementPanel: React.FC<PanelProps> = ({
    element, state, libraryItems, equipmentList, onUpdate, onDelete, onClose,
    onSelectElement, onRemoveConnection, onUpdateConnection
}) => {
    // Determine if this element type supports ports based on definition (or current state for custom)
    const libItem = libraryItems.find(i => i.type === element.type);
    const customItem = state.customIcons.find(i => i.id === element.type);
    const hasPorts = libItem ? libItem.hasPorts : (customItem ? customItem.hasPorts : element.portCount > 0);

    const [showColorPicker, setShowColorPicker] = React.useState(false);
    const pickerRef = React.useRef<HTMLDivElement>(null);

    // Local state for actions in the port table
    const [disconnectingPortId, setDisconnectingPortId] = React.useState<string | null>(null);
    const [reassigningPortId, setReassigningPortId] = React.useState<string | null>(null);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = React.useState(false);

    // Searchable Dropdown State
    const [linkSearchTerm, setLinkSearchTerm] = React.useState('');
    const [isLinkDropdownOpen, setIsLinkDropdownOpen] = React.useState(false);
    const linkDropdownRef = React.useRef<HTMLDivElement>(null);

    // Close picker when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                setShowColorPicker(false);
            }
            if (linkDropdownRef.current && !linkDropdownRef.current.contains(event.target as Node)) {
                setIsLinkDropdownOpen(false);
            }
        };
        if (showColorPicker || isLinkDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showColorPicker, isLinkDropdownOpen]);

    // Generate ports list enriched with connection data
    const portsList = React.useMemo(() => {
        const list = [];
        for (let i = 1; i <= element.portCount; i++) {
            const portId = `p${i}`;
            const portData = element.ports[portId] || { id: portId };

            // Find connection
            const conn = state.connections.find(c =>
                (c.from.elementId === element.id && c.from.portId === portId) ||
                (c.to.elementId === element.id && c.to.portId === portId)
            );

            let connectedToLabel = '—';
            let connectedDeviceId = '';
            let connectedPortLabel = '';

            if (conn) {
                const targetId = conn.from.elementId === element.id ? conn.to.elementId : conn.from.elementId;
                const targetPortId = conn.from.elementId === element.id ? conn.to.portId : conn.from.portId;
                const target = state.elements.find(e => e.id === targetId);

                if (target) {
                    connectedToLabel = target.label;
                    connectedDeviceId = target.id;
                    connectedPortLabel = `Port ${targetPortId.replace('p', '')}`;
                } else {
                    connectedToLabel = 'Unknown';
                }
            }

            list.push({
                num: i,
                id: portId,
                vlan: portData.vlan || element.vlan || '-',
                status: conn ? 'Occupied' : 'Free',
                connectedToLabel,
                connectedDeviceId,
                connectedPortLabel,
                connectionId: conn?.id
            });
        }
        return list;
    }, [element, state.connections, state.elements]);

    // Derived list of free ports for Reassign Dropdown
    const freePorts = React.useMemo(() => {
        return portsList.filter(p => p.status === 'Free').map(p => p.id);
    }, [portsList]);

    const linkedAsset = React.useMemo(() => {
        return equipmentList.find(e => e.id === element.linkedEquipmentId);
    }, [equipmentList, element.linkedEquipmentId]);

    // Filter equipment for the dropdown
    const filteredEquipment = React.useMemo(() => {
        if (!linkSearchTerm) return equipmentList.slice(0, 20); // Show first 20 if empty
        const lower = linkSearchTerm.toLowerCase();
        return equipmentList.filter(eq =>
            eq.equipment_name.toLowerCase().includes(lower) ||
            eq.equipment_inv_number.toLowerCase().includes(lower) ||
            eq.equipment_serial_number.toLowerCase().includes(lower)
        ).slice(0, 20); // Limit results for performance
    }, [equipmentList, linkSearchTerm]);

    const handleDisconnect = (connectionId: string) => {
        onRemoveConnection(connectionId);
        setDisconnectingPortId(null);
    };

    const handleReassign = (connectionId: string, newPortId: string) => {
        const conn = state.connections.find(c => c.id === connectionId);
        if (!conn) return;

        // Determine which side of the connection is the CURRENT element
        const isFrom = conn.from.elementId === element.id;

        const updates = isFrom
            ? { from: { ...conn.from, portId: newPortId } }
            : { to: { ...conn.to, portId: newPortId } };

        onUpdateConnection(connectionId, updates);
        setReassigningPortId(null);
    };

    const handlePortVlanChange = (portId: string, vlan: string) => {
        onUpdate(element.id, {
            ports: {
                ...element.ports,
                [portId]: { ...element.ports[portId], id: portId, vlan }
            }
        });
    };

    const handlePortCountChange = (newCountStr: string) => {
        const newCount = parseInt(newCountStr, 10);
        if (isNaN(newCount) || newCount < 1 || newCount > 100) return;

        if (newCount < element.portCount) {
            // Check if we are deleting occupied ports
            const portsToDelete = [];
            for (let i = newCount + 1; i <= element.portCount; i++) {
                portsToDelete.push(`p${i}`);
            }

            const occupiedPortsToDelete = portsToDelete.filter(pid =>
                portsList.find(p => p.id === pid)?.status === 'Occupied'
            );

            if (occupiedPortsToDelete.length > 0) {
                alert(`Невозможно уменьшить количество портов.\nПорты ${occupiedPortsToDelete.join(', ')} заняты подключениями.\nПожалуйста, отключите их перед удалением.`);
                return;
            }
        }

        onUpdate(element.id, { portCount: newCount });
    };

    const handleDeleteElement = () => {
        setIsDeleteConfirmOpen(true);
    };

    const confirmDelete = () => {
        onDelete(element.id);
        setIsDeleteConfirmOpen(false);
    };

    const handleLinkEquipment = (equipmentId: string) => {
        setLinkSearchTerm('');
        setIsLinkDropdownOpen(false);

        if (!equipmentId) {
            onUpdate(element.id, { linkedEquipmentId: undefined });
            return;
        }

        const asset = equipmentList.find(e => e.id === equipmentId);

        // Optionally update label if it matches default/generic name
        let updates: Partial<MapElement> = { linkedEquipmentId: equipmentId };

        // Simple logic: if label is generic (from library), update it to asset name
        if (libItem && element.label === libItem.label && asset) {
            updates.label = asset.equipment_name;
        }

        onUpdate(element.id, updates);
    };

    const labelClass = "block text-xs font-bold text-gray-700 dark:text-gray-200 mb-1";

    return (
        <div className="w-96 bg-white dark:bg-dark-card-bg border-l border-gray-200 dark:border-dark-border flex flex-col h-full shadow-lg z-20 animate-fade-in-right">
            {/* Header */}
            <div className="p-3 border-b border-gray-200 dark:border-dark-border flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/50">
                <div className="flex items-center min-w-0 mr-2">
                    <div className="p-1.5 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-md mr-2 shadow-sm flex-shrink-0">
                        <DynamicIcon name={libItem?.icon as any || 'StopIcon'} className="w-5 h-5" style={{ color: element.color || '#9CA3AF' }} />
                    </div>
                    <div className="truncate">
                        <h2 className="font-bold text-gray-900 dark:text-white text-sm truncate">{element.label}</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{libItem?.label || customItem?.name || element.type}</p>
                    </div>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0">
                    <button
                        onClick={handleDeleteElement}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                        title="Удалить"
                    >
                        <DynamicIcon name="TrashIcon" className="w-5 h-5" />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded transition-colors"
                        title="Закрыть"
                    >
                        <DynamicIcon name="XMarkIcon" className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="p-3 space-y-4 overflow-y-auto flex-grow custom-scrollbar">
                {/* General Info */}
                <div className="space-y-3">
                    <div>
                        <label className={labelClass}>Свойства</label>
                        <div className="flex gap-2">
                            {/* Color Picker Button (Compact) */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowColorPicker(!showColorPicker)}
                                    className="w-10 h-[38px] rounded-lg border border-gray-300 dark:border-dark-border flex items-center justify-center bg-white dark:bg-dark-hover-bg hover:border-teal-custom transition-colors"
                                    title="Цвет иконки"
                                >
                                    <span
                                        className="w-5 h-5 rounded-full border border-gray-200 shadow-sm"
                                        style={{ backgroundColor: element.color || '#9CA3AF' }}
                                    ></span>
                                </button>

                                {showColorPicker && (
                                    <div ref={pickerRef} className="absolute z-30 mt-2 p-3 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200 dark:border-slate-600 w-48">
                                        <button
                                            onClick={() => {
                                                onUpdate(element.id, { color: undefined });
                                                setShowColorPicker(false);
                                            }}
                                            className="w-full mb-3 flex items-center justify-center py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-700 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30 dark:hover:text-red-400 rounded transition-colors"
                                        >
                                            <DynamicIcon name="XMarkIcon" className="w-3 h-3 mr-1" />
                                            Сбросить цвет
                                        </button>
                                        <div className="grid grid-cols-5 gap-2">
                                            {PRESET_COLORS.map(color => (
                                                <button
                                                    key={color}
                                                    onClick={() => onUpdate(element.id, { color })}
                                                    className={`w-6 h-6 rounded-full border border-gray-200 ${element.color === color ? 'ring-2 ring-offset-1 ring-teal-custom' : ''}`}
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Name Input */}
                            <StyledInput
                                value={element.label}
                                onChange={(e) => onUpdate(element.id, { label: e.target.value })}
                                className="flex-grow font-medium border-gray-300 focus:border-teal-custom text-gray-900 dark:text-white"
                                placeholder="Название"
                            />
                        </div>
                    </div>

                    {/* Equipment Linking Section (Combobox) */}
                    {['device', 'server', 'network'].includes(element.category) && (
                        <div>
                            <label className={labelClass}>Связь с оборудованием</label>

                            {linkedAsset ? (
                                // SELECTED STATE
                                <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-lg p-3 relative group">
                                    <button
                                        onClick={() => handleLinkEquipment('')}
                                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-white dark:bg-slate-800 rounded shadow-sm"
                                        title="Отвязать устройство"
                                    >
                                        <DynamicIcon name="XMarkIcon" className="w-3 h-3" />
                                    </button>

                                    <div className="text-sm font-bold text-teal-800 dark:text-teal-300 pr-4 mb-1">
                                        {linkedAsset.equipment_name}
                                    </div>
                                    <div className="space-y-1 text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500 dark:text-teal-400">Инв. №:</span>
                                            <span className="font-mono text-gray-700 dark:text-gray-200">{linkedAsset.equipment_inv_number}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500 dark:text-teal-400">Серийный №:</span>
                                            <span className="font-mono text-gray-700 dark:text-gray-200">{linkedAsset.equipment_serial_number}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500 dark:text-teal-400">Ответственный:</span>
                                            <span className="text-gray-700 dark:text-gray-200 text-right truncate pl-2">{linkedAsset.responsible_person_name}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                // SEARCH STATE
                                <div className="relative" ref={linkDropdownRef}>
                                    <div className="relative">
                                        <StyledInput
                                            placeholder="Поиск (Название, S/N, Инв)..."
                                            value={linkSearchTerm}
                                            onChange={(e) => {
                                                setLinkSearchTerm(e.target.value);
                                                setIsLinkDropdownOpen(true);
                                            }}
                                            onFocus={() => setIsLinkDropdownOpen(true)}
                                            className="pr-8"
                                        />
                                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                                            <DynamicIcon name="SearchIcon" className="w-4 h-4 text-gray-400" />
                                        </div>
                                    </div>

                                    {isLinkDropdownOpen && (
                                        <div className="absolute z-50 mt-1 w-full bg-white dark:bg-slate-800 rounded-md shadow-lg max-h-60 overflow-y-auto border border-gray-200 dark:border-slate-700">
                                            {filteredEquipment.length > 0 ? (
                                                filteredEquipment.map(eq => (
                                                    <button
                                                        key={eq.id}
                                                        onClick={() => handleLinkEquipment(eq.id)}
                                                        className="w-full text-left px-3 py-2 text-xs hover:bg-teal-50 dark:hover:bg-slate-700 border-b border-gray-100 dark:border-slate-700 last:border-0"
                                                    >
                                                        <div className="font-bold text-gray-800 dark:text-gray-200 truncate">
                                                            {eq.equipment_name}
                                                        </div>
                                                        <div className="flex justify-between text-gray-500 dark:text-gray-400 mt-0.5">
                                                            <span className="font-mono">{eq.equipment_inv_number}</span>
                                                            <span className="font-mono text-[10px] opacity-75">{eq.equipment_serial_number}</span>
                                                        </div>
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="p-3 text-xs text-gray-500 text-center">Ничего не найдено</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {hasPorts && (
                        <>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={labelClass}>IP адрес</label>
                                    <StyledInput
                                        value={element.ip || ''}
                                        onChange={(e) => onUpdate(element.id, { ip: e.target.value })}
                                        placeholder="x.x.x.x"
                                        className="text-gray-900 dark:text-white text-xs"
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>VLAN (mgmt)</label>
                                    <StyledInput
                                        value={element.vlan || ''}
                                        onChange={(e) => onUpdate(element.id, { vlan: e.target.value })}
                                        placeholder="ID"
                                        className="text-gray-900 dark:text-white text-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Количество портов</label>
                                <div className="flex items-center">
                                    <StyledInput
                                        type="number"
                                        min="1"
                                        max="100"
                                        value={element.portCount}
                                        onChange={(e) => handlePortCountChange(e.target.value)}
                                        className="font-bold text-center"
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Ports Table */}
                {hasPorts && (
                    <div className="mt-4">
                        <h3 className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-2 uppercase tracking-wide flex items-center">
                            <DynamicIcon name="ArrowsRightLeftIcon" className="w-3 h-3 mr-1.5" />
                            Коммутация
                        </h3>
                        <div className="border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-dark-card-bg shadow-sm">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-semibold">
                                    <tr>
                                        <th className="p-2 border-b border-gray-200 dark:border-slate-700 w-8 text-center">#</th>
                                        <th className="p-2 border-b border-gray-200 dark:border-slate-700 w-12 text-center">VLAN</th>
                                        <th className="p-2 border-b border-gray-200 dark:border-slate-700">Подключение</th>
                                        <th className="p-2 border-b border-gray-200 dark:border-slate-700 w-14 text-center">Действия</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {portsList.map(p => (
                                        <tr key={p.num} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                                            {/* Port Number */}
                                            <td className="p-1.5 text-center font-mono text-gray-600 dark:text-gray-400 font-medium">{p.num}</td>

                                            {/* VLAN Input */}
                                            <td className="p-1.5">
                                                <input
                                                    className="w-full bg-transparent border-b border-gray-300 dark:border-slate-600 focus:border-teal-custom outline-none text-center font-mono text-gray-800 dark:text-gray-200 placeholder-gray-300 text-[10px]"
                                                    value={element.ports[p.id]?.vlan || ''}
                                                    placeholder={element.vlan || '-'}
                                                    onChange={(e) => handlePortVlanChange(p.id, e.target.value)}
                                                />
                                            </td>

                                            {/* Connection Info */}
                                            <td className="p-1.5">
                                                {p.status === 'Occupied' ? (
                                                    <button
                                                        className="text-left group flex flex-col w-full"
                                                        onClick={() => onSelectElement(p.connectedDeviceId)}
                                                        title="Перейти к устройству"
                                                    >
                                                        <span className="font-bold text-teal-700 dark:text-teal-400 hover:underline truncate w-28 block">
                                                            {p.connectedToLabel}
                                                        </span>
                                                        <span className="text-[10px] text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300">
                                                            {p.connectedPortLabel}
                                                        </span>
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-400 dark:text-gray-600 italic text-[10px]">Свободен</span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="p-1.5 text-center relative">
                                                {p.status === 'Occupied' && p.connectionId ? (
                                                    disconnectingPortId === p.id ? (
                                                        <div className="absolute right-2 top-1 bg-white dark:bg-slate-800 shadow-lg border border-red-200 rounded p-1 flex items-center gap-1 z-10 animate-fade-in">
                                                            <button
                                                                onClick={() => handleDisconnect(p.connectionId!)}
                                                                className="p-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
                                                                title="Подтвердить"
                                                            >
                                                                <DynamicIcon name="CheckIcon" className="w-3 h-3" />
                                                            </button>
                                                            <button
                                                                onClick={() => setDisconnectingPortId(null)}
                                                                className="p-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                                                                title="Отмена"
                                                            >
                                                                <DynamicIcon name="XMarkIcon" className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    ) : reassigningPortId === p.id ? (
                                                        <div className="absolute right-0 top-0 bg-white dark:bg-slate-800 shadow-xl border border-blue-200 rounded p-2 z-20 w-40 text-left">
                                                            <div className="text-[10px] font-bold text-gray-600 dark:text-gray-300 mb-1 px-1">Перенести на:</div>
                                                            {freePorts.length > 0 ? (
                                                                <div className="max-h-32 overflow-y-auto space-y-1">
                                                                    {freePorts.map(freeP => (
                                                                        <button
                                                                            key={freeP}
                                                                            onClick={() => handleReassign(p.connectionId!, freeP)}
                                                                            className="block w-full text-left px-2 py-1 text-xs hover:bg-blue-50 text-gray-800 dark:text-gray-200 rounded"
                                                                        >
                                                                            Port {freeP.replace('p', '')}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <div className="text-[10px] text-red-500 px-1">Нет свободных портов</div>
                                                            )}
                                                            <button
                                                                onClick={() => setReassigningPortId(null)}
                                                                className="mt-2 w-full text-center text-[10px] text-gray-500 hover:text-gray-700 border-t border-gray-100 dark:border-slate-700 pt-1"
                                                            >
                                                                Отмена
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center justify-center gap-1">
                                                            <button
                                                                onClick={() => setReassigningPortId(p.id)}
                                                                className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                                                                title="Переназначить"
                                                            >
                                                                <DynamicIcon name="ArrowsRightLeftIcon" className="w-3 h-3" />
                                                            </button>
                                                            <button
                                                                onClick={() => setDisconnectingPortId(p.id)}
                                                                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                                                title="Отключить"
                                                            >
                                                                <DynamicIcon name="XMarkIcon" className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    )
                                                ) : null}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={async () => confirmDelete()}
                title="Удалить элемент?"
                message={`Вы уверены, что хотите безвозвратно удалить "${element.label}"?`}
                type="danger"
                confirmLabel="Удалить"
            />
        </div>
    );
};

export default NetworkMapElementPanel;
