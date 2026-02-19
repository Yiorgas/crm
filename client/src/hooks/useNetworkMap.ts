
import * as React from 'react';
import { NetworkMapState, MapElement, Connection, LibraryItem, CustomIcon } from '../types/networkMapTypes';
import { LIBRARY_ITEMS } from '../data/networkMapData';
import { loadMap, saveMap } from '../services/api/networkMapService';

/** Generate a v4 UUID that works in non-secure (HTTP) contexts */
function generateUUID(): string {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 1
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const HISTORY_LIMIT = 20;

export const useNetworkMap = () => {
    // Current State
    const [state, setState] = React.useState<NetworkMapState>({
        mapMeta: { id: '', name: '', lastUpdated: '' },
        elements: [],
        connections: [],
        customIcons: []
    });

    // History State
    const [history, setHistory] = React.useState<NetworkMapState[]>([]);
    const [historyIndex, setHistoryIndex] = React.useState(-1);

    // Multi-Selection State
    const [selectedElementIds, setSelectedElementIds] = React.useState<Set<string>>(new Set());
    const [selectedConnectionId, setSelectedConnectionIdState] = React.useState<string | null>(null);
    const [clipboard, setClipboard] = React.useState<MapElement[]>([]);

    const [transform, setTransform] = React.useState({ x: 0, y: 0, k: 1 });
    const [isLoading, setIsLoading] = React.useState(true);

    // Connection Mode State
    const [isConnecting, setIsConnecting] = React.useState(false);
    const [connectionSourceId, setConnectionSourceId] = React.useState<string | null>(null);

    // Initial Load
    React.useEffect(() => {
        loadMap().then(data => {
            const initialState = { ...data, customIcons: data.customIcons || [] };
            setState(initialState);
            // Initialize history
            setHistory([initialState]);
            setHistoryIndex(0);
            setIsLoading(false);
        });
    }, []);

    // --- History Helper ---
    const updateState = (
        newStateOrUpdater: NetworkMapState | ((prev: NetworkMapState) => NetworkMapState),
        skipHistory: boolean = false
    ) => {
        setState(prev => {
            const newState = typeof newStateOrUpdater === 'function' ? newStateOrUpdater(prev) : newStateOrUpdater;

            if (!skipHistory) {
                // Push to history
                const newHistory = history.slice(0, historyIndex + 1);
                newHistory.push(newState);

                if (newHistory.length > HISTORY_LIMIT) {
                    newHistory.shift();
                }

                setHistory(newHistory);
                setHistoryIndex(newHistory.length - 1);
            }

            return newState;
        });
    };

    const undo = () => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            setState(history[newIndex]);
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            setState(history[newIndex]);
        }
    };

    // --- Helpers to ensure mutual exclusion of selection ---
    const selectElements = (ids: string[], append: boolean = false) => {
        if (append) {
            setSelectedElementIds(prev => {
                const next = new Set(prev);
                ids.forEach(id => {
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                });
                return next;
            });
        } else {
            setSelectedElementIds(new Set(ids));
        }
        if (ids.length > 0) setSelectedConnectionIdState(null);
    };

    const clearSelection = () => {
        setSelectedElementIds(new Set());
        setSelectedConnectionIdState(null);
    };

    const setSelectedConnectionId = (id: string | null) => {
        setSelectedConnectionIdState(id);
        if (id) setSelectedElementIds(new Set());
    };

    // --- Actions ---

    const addElement = (type: string, x: number, y: number, portCount?: number) => {
        let item = LIBRARY_ITEMS.find(i => i.type === type);
        let customIcon: CustomIcon | undefined;

        if (!item) {
            customIcon = state.customIcons.find(ci => ci.id === type);
            if (customIcon) {
                item = {
                    type: customIcon.id,
                    label: customIcon.name,
                    icon: 'StarIcon',
                    category: customIcon.category,
                    hasPorts: customIcon.hasPorts,
                    defaultSize: { w: 64, h: 64 }
                };
            }
        }

        if (!item) return;

        const newElement: MapElement = {
            id: generateUUID(),
            type,
            category: item.category,
            x,
            y,
            width: item.defaultSize.w,
            height: item.defaultSize.h,
            label: item.label,
            layer: item.category === 'plan' ? 'background' : 'default',
            portCount: portCount ?? 0,
            color: item.category === 'plan' ? '#374151' : '#9CA3AF',
            ports: {}
        };

        updateState(prev => ({ ...prev, elements: [...prev.elements, newElement] }));
        return newElement.id;
    };

    const updateElement = (id: string, updates: Partial<MapElement>) => {
        updateState(prev => ({
            ...prev,
            elements: prev.elements.map(el => el.id === id ? { ...el, ...updates } : el)
        }));
    };

    // Bulk Move (Updated to support skipping history for drag operations)
    const moveElements = (moves: { id: string, x: number, y: number }[], skipHistory: boolean = false) => {
        const movesMap = new Map(moves.map(m => [m.id, m]));
        updateState(prev => ({
            ...prev,
            elements: prev.elements.map(el => {
                const move = movesMap.get(el.id);
                return move ? { ...el, x: move.x, y: move.y } : el;
            })
        }), skipHistory);
    };

    const removeElement = (id: string) => {
        removeElements([id]);
    };

    const removeElements = (ids: string[]) => {
        const idsSet = new Set(ids);
        updateState(prev => ({
            ...prev,
            elements: prev.elements.filter(el => !idsSet.has(el.id)),
            connections: prev.connections.filter(c => !idsSet.has(c.from.elementId) && !idsSet.has(c.to.elementId))
        }));
        setSelectedElementIds(prev => {
            const next = new Set(prev);
            ids.forEach(id => next.delete(id));
            return next;
        });
    };

    const addConnection = (fromId: string, fromPort: string, toId: string, toPort: string) => {
        const newConn: Connection = {
            id: generateUUID(),
            from: { elementId: fromId, portId: fromPort },
            to: { elementId: toId, portId: toPort },
            color: '#94A3B8',
            waypoints: []
        };
        updateState(prev => ({ ...prev, connections: [...prev.connections, newConn] }));
        setConnectionSourceId(null);
        setIsConnecting(false);
    };

    const removeConnection = (id: string) => {
        updateState(prev => ({ ...prev, connections: prev.connections.filter(c => c.id !== id) }));
        if (selectedConnectionId === id) setSelectedConnectionId(null);
    };

    const updateConnection = (id: string, updates: Partial<Connection>, skipHistory: boolean = false) => {
        updateState(prev => ({
            ...prev,
            connections: prev.connections.map(c => c.id === id ? { ...c, ...updates } : c)
        }), skipHistory);
    };

    const addCustomIcon = (icon: CustomIcon) => {
        updateState(prev => ({
            ...prev,
            customIcons: [...prev.customIcons, icon]
        }));
    };

    const removeCustomIcon = (id: string) => {
        updateState(prev => ({
            ...prev,
            customIcons: prev.customIcons.filter(ci => ci.id !== id),
            elements: prev.elements.filter(el => el.type !== id),
            connections: prev.connections.filter(c => {
                const elementsToRemove = prev.elements.filter(el => el.type === id).map(e => e.id);
                return !elementsToRemove.includes(c.from.elementId) && !elementsToRemove.includes(c.to.elementId);
            })
        }));
    };

    // --- Clipboard Logic ---
    const copySelection = () => {
        const toCopy = state.elements.filter(e => selectedElementIds.has(e.id));
        if (toCopy.length > 0) {
            setClipboard(toCopy);
        }
    };

    const pasteSelection = () => {
        if (clipboard.length === 0) return;

        const OFFSET = 30;

        const newElements: MapElement[] = [];
        const newIds: string[] = [];

        clipboard.forEach(item => {
            const newId = crypto.randomUUID();
            newElements.push({
                ...item,
                id: newId,
                x: item.x + OFFSET,
                y: item.y + OFFSET,
                label: `${item.label} (Copy)`
            });
            newIds.push(newId);
        });

        updateState(prev => ({
            ...prev,
            elements: [...prev.elements, ...newElements]
        }));

        setSelectedElementIds(new Set(newIds));
    };

    const persist = async () => {
        return await saveMap(state);
    };

    // Chain Highlighting Logic (BFS)
    const highlightedChain = React.useMemo(() => {
        const primaryId = selectedElementIds.size === 1 ? (Array.from(selectedElementIds)[0] as string) : null;
        if (!primaryId) return { nodes: new Set<string>(), links: new Set<string>(), upstream: new Set<string>(), downstream: new Set<string>() };

        const nodes = new Set<string>([primaryId]);
        const links = new Set<string>();
        const upstream = new Set<string>();
        const downstream = new Set<string>();

        const queue = [primaryId];
        const visited = new Set<string>([primaryId]);

        while (queue.length > 0) {
            const currentId = queue.shift()!;
            state.connections.forEach(conn => {
                const isFrom = conn.from.elementId === currentId;
                const isTo = conn.to.elementId === currentId;

                if (isFrom || isTo) {
                    const neighborId = isFrom ? conn.to.elementId : conn.from.elementId;
                    if (!visited.has(neighborId)) {
                        visited.add(neighborId);
                        nodes.add(neighborId);
                        queue.push(neighborId);
                    }
                    if (!links.has(conn.id)) {
                        links.add(conn.id);
                        if (currentId === primaryId) {
                            if (isFrom) downstream.add(conn.id);
                            else upstream.add(conn.id);
                        }
                    }
                }
            });
        }
        return { nodes, links, upstream, downstream };
    }, [selectedElementIds, state.connections]);

    return {
        state,
        transform,
        setTransform,
        isLoading,
        selectedElementIds,
        selectElements,
        clearSelection,
        selectedConnectionId,
        setSelectedConnectionId,
        // Methods
        addElement,
        updateElement,
        moveElements,
        removeElement,
        removeElements,
        addConnection,
        removeConnection,
        updateConnection,
        addCustomIcon,
        removeCustomIcon,
        copySelection,
        pasteSelection,
        save: persist,
        // Undo/Redo
        undo,
        redo,
        canUndo: historyIndex > 0,
        canRedo: historyIndex < history.length - 1,
        // Connection Mode
        isConnecting,
        setIsConnecting,
        connectionSourceId,
        setConnectionSourceId,
        // Calculated
        highlightedChain
    };
};
