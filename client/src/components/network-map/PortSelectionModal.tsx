
import * as React from 'react';
import Portal from '../Portal';
import DynamicIcon from '../icons';
import { MapElement, NetworkMapState } from '../../types/networkMapTypes';

interface PortSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (fromPort: string, toPort: string) => void;
    sourceElement: MapElement;
    targetElement: MapElement;
    state: NetworkMapState;
}

const PortSelectionModal: React.FC<PortSelectionModalProps> = ({ isOpen, onClose, onConfirm, sourceElement, targetElement, state }) => {
    const [fromPort, setFromPort] = React.useState('');
    const [toPort, setToPort] = React.useState('');

    // Filter free ports
    const getFreePorts = (el: MapElement) => {
        const ports = [];
        for (let i = 1; i <= el.portCount; i++) {
            const pid = `p${i}`;
            const isTaken = state.connections.some(c => 
                (c.from.elementId === el.id && c.from.portId === pid) ||
                (c.to.elementId === el.id && c.to.portId === pid)
            );
            if (!isTaken) ports.push(pid);
        }
        return ports;
    };

    const sourcePorts = React.useMemo(() => getFreePorts(sourceElement), [sourceElement, state.connections]);
    const targetPorts = React.useMemo(() => getFreePorts(targetElement), [targetElement, state.connections]);

    React.useEffect(() => {
        if (isOpen) {
            setFromPort(sourcePorts[0] || '');
            setToPort(targetPorts[0] || '');
        }
    }, [isOpen, sourcePorts, targetPorts]);

    const handleConfirm = () => {
        if (fromPort && toPort) {
            onConfirm(fromPort, toPort);
        }
    };

    if (!isOpen) return null;

    return (
        <Portal>
            <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-modal p-4 animate-fade-in">
                <div className="bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-xl p-6 w-full max-w-lg animate-scale-in">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-text-main dark:text-dark-text-main">Соединение устройств</h3>
                        <button onClick={onClose}><DynamicIcon name="XMarkIcon" className="w-5 h-5 text-gray-400" /></button>
                    </div>

                    <div className="flex items-center justify-between gap-4 mb-8">
                        <div className="flex-1 text-center">
                            <div className="font-bold text-teal-custom truncate">{sourceElement.label}</div>
                            <div className="text-xs text-gray-500">{sourceElement.type}</div>
                            <select 
                                value={fromPort} 
                                onChange={e => setFromPort(e.target.value)}
                                className="mt-2 w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"
                            >
                                {sourcePorts.length === 0 && <option value="">Нет портов</option>}
                                {sourcePorts.map(p => <option key={p} value={p}>Port {p.replace('p','')}</option>)}
                            </select>
                        </div>

                        <div className="text-gray-400"><DynamicIcon name="ArrowsRightLeftIcon" className="w-6 h-6" /></div>

                        <div className="flex-1 text-center">
                            <div className="font-bold text-teal-custom truncate">{targetElement.label}</div>
                            <div className="text-xs text-gray-500">{targetElement.type}</div>
                            <select 
                                value={toPort} 
                                onChange={e => setToPort(e.target.value)}
                                className="mt-2 w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600"
                            >
                                {targetPorts.length === 0 && <option value="">Нет портов</option>}
                                {targetPorts.map(p => <option key={p} value={p}>Port {p.replace('p','')}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200">Отмена</button>
                        <button 
                            onClick={handleConfirm} 
                            disabled={!fromPort || !toPort}
                            className="px-4 py-2 text-sm font-medium text-white bg-teal-custom rounded hover:bg-teal-hover disabled:opacity-50"
                        >
                            Соединить
                        </button>
                    </div>
                </div>
            </div>
        </Portal>
    );
};

export default PortSelectionModal;
