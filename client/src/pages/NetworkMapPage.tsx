
import * as React from 'react';
import { useNetworkMap } from '../hooks/useNetworkMap';
import NetworkMapSidebar from '../components/network-map/NetworkMapSidebar';
import NetworkMapCanvas from '../components/network-map/NetworkMapCanvas';
import NetworkMapElementPanel from '../components/network-map/NetworkMapElementPanel';
import NetworkMapToolbar from '../components/network-map/NetworkMapToolbar';
import NetworkMapSearch from '../components/network-map/NetworkMapSearch';
import PortSelectionModal from '../components/network-map/PortSelectionModal';
import PortCountSelectModal from '../components/network-map/PortCountSelectModal';
import { useToast } from '../contexts/ToastContext';
import DynamicIcon from '../components/icons';
import { LIBRARY_ITEMS } from '../data/networkMapData';
import { EquipmentItem } from '../types';
import { LibraryItem } from '../types/networkMapTypes';
import * as api from '../services/api';
import * as networkLibrary from '../services/api/networkMapLibrary.api';

const NetworkMapPage: React.FC = () => {
    const [libraryItems, setLibraryItems] = React.useState<LibraryItem[]>(LIBRARY_ITEMS);

    const {
        state, transform, setTransform, isLoading,
        selectedElementIds, selectElements, clearSelection,
        selectedConnectionId, setSelectedConnectionId,
        addElement, updateElement, moveElements, removeElement, removeElements,
        addConnection, removeConnection, updateConnection, save,
        addCustomIcon, removeCustomIcon,
        copySelection, pasteSelection,
        undo, redo, canUndo, canRedo,
        isConnecting, setIsConnecting, connectionSourceId, setConnectionSourceId, highlightedChain
    } = useNetworkMap(libraryItems);

    const { addToast } = useToast();
    const [isSaving, setIsSaving] = React.useState(false);
    const [connectionModalData, setConnectionModalData] = React.useState<{ sourceId: string, targetId: string } | null>(null);
    const [equipmentList, setEquipmentList] = React.useState<EquipmentItem[]>([]);

    // Port Selection State
    const [pendingDrop, setPendingDrop] = React.useState<{ type: string, x: number, y: number } | null>(null);

    // Fetch equipment and library items
    React.useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch active equipment (In Stock, Issued, In Use)
                const eqResponse = await api.getEquipment(1, 2000, { status: 'Все', type: 'Все', location: 'Все' });
                setEquipmentList(eqResponse.data);

                // Fetch dictionary elements for library
                try {
                    const elems = await networkLibrary.getElements();
                    const dynamicItems: LibraryItem[] = elems.map(el => ({
                        type: el.type_key,
                        label: el.label,
                        icon: el.icon || '',
                        customIconUrl: el.custom_icon_url || undefined,
                        category: el.category_slug,
                        hasPorts: el.has_ports,
                        defaultSize: { w: el.default_width, h: el.default_height },
                    }));
                    // Combine dynamic items with hardcoded fallback items (ignoring duplicates by type)
                    const combined = [...dynamicItems];
                    for (const fallback of LIBRARY_ITEMS) {
                        if (!combined.some(i => i.type === fallback.type)) {
                            combined.push(fallback);
                        }
                    }
                    setLibraryItems(combined);
                } catch (libErr) {
                    console.error("Failed to load network library items", libErr);
                }
            } catch (e) {
                console.error("Failed to load equipment list", e);
            }
        };
        fetchData();
    }, []);

    const handleDrop = (e: React.DragEvent, x: number, y: number) => {
        const type = e.dataTransfer.getData('elementType');
        if (type) {
            // Check library
            let hasPorts = false;
            let itemName = '';

            const libItem = libraryItems.find(i => i.type === type);
            if (libItem) {
                hasPorts = libItem.hasPorts;
                itemName = libItem.label;
            } else {
                // Check custom icons
                const customItem = state.customIcons.find(i => i.id === type);
                if (customItem) {
                    hasPorts = customItem.hasPorts;
                    itemName = customItem.name;
                }
            }

            if (hasPorts) {
                // Device with ports: Ask user for count (1-100)
                setPendingDrop({ type, x, y });
            } else {
                // Plan element / Furniture: Add directly with 0 ports
                const id = addElement(type, x, y, 0);
                if (id) selectElements([id], false);
            }
        }
    };

    const confirmPortSelection = (count: number) => {
        if (pendingDrop) {
            const id = addElement(pendingDrop.type, pendingDrop.x, pendingDrop.y, count);
            if (id) selectElements([id], false);
            setPendingDrop(null);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        const success = await save();
        setIsSaving(false);
        if (success) addToast('Карта сети успешно сохранена', 'success');
        else addToast('Ошибка при сохранении карты', 'error');
    };

    const handleExport = async () => {
        try {
            const html2canvas = (await import('html2canvas')).default;
            const element = document.getElementById('network-map-canvas');
            if (element) {
                const canvas = await html2canvas(element, {
                    scale: 2, // High resolution
                    useCORS: true,
                    ignoreElements: (el) => el.classList.contains('no-print') // Ignore tools if marked
                });

                const link = document.createElement('a');
                link.download = `network_map_${new Date().toISOString().split('T')[0]}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
                addToast('Изображение скачано', 'success');
            }
        } catch (e) {
            console.error(e);
            addToast('Ошибка при экспорте изображения', 'error');
        }
    };

    const handleConnectionClick = (targetId: string) => {
        if (!connectionSourceId) {
            setConnectionSourceId(targetId);
            addToast('Выберите второе устройство', 'info');
        } else {
            if (connectionSourceId === targetId) return;
            setConnectionModalData({ sourceId: connectionSourceId, targetId });
        }
    };

    const handleConnectionConfirm = (fromPort: string, toPort: string) => {
        if (connectionModalData) {
            addConnection(connectionModalData.sourceId, fromPort, connectionModalData.targetId, toPort);
            setConnectionModalData(null);
        }
    };

    const handleSearchResultSelect = (id: string) => {
        selectElements([id], false);
    };

    // Determine which element to show in panel (only if exactly 1 is selected)
    const selectedElement = React.useMemo(() => {
        if (selectedElementIds.size === 1) {
            const id = Array.from(selectedElementIds)[0];
            return state.elements.find(e => e.id === id);
        }
        return null;
    }, [state.elements, selectedElementIds]);

    const sourceElement = React.useMemo(() =>
        connectionModalData ? state.elements.find(e => e.id === connectionModalData.sourceId) : null,
        [state.elements, connectionModalData]);

    const targetElement = React.useMemo(() =>
        connectionModalData ? state.elements.find(e => e.id === connectionModalData.targetId) : null,
        [state.elements, connectionModalData]);

    // Helper to get item name for modal
    const pendingItemName = React.useMemo(() => {
        if (!pendingDrop) return '';
        const libItem = libraryItems.find(i => i.type === pendingDrop.type);
        if (libItem) return libItem.label;
        const customItem = state.customIcons.find(i => i.id === pendingDrop.type);
        return customItem ? customItem.name : '';
    }, [pendingDrop, state.customIcons]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                <div className="flex flex-col items-center">
                    <DynamicIcon name="CogIcon" className="w-10 h-10 animate-spin text-teal-custom mb-3" />
                    <span className="text-text-secondary">Загрузка карты...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-100px)] border border-gray-200 dark:border-dark-border rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900 relative">

            <NetworkMapSidebar
                onDragStart={(e, type) => e.dataTransfer.setData('elementType', type)}
                customIcons={state.customIcons}
                onAddCustomIcon={addCustomIcon}
                onRemoveCustomIcon={removeCustomIcon}
                onLibraryItemAdded={(item) => setLibraryItems(prev => [...prev, item])}
            />

            <div className="flex-grow relative flex flex-col h-full overflow-hidden">
                {/* Search Bar */}
                <NetworkMapSearch
                    elements={state.elements}
                    equipmentList={equipmentList}
                    onSelect={handleSearchResultSelect}
                />

                {/* Connection Mode Banner */}
                {isConnecting && (
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30 bg-teal-600 text-white px-4 py-2 rounded-full shadow-lg text-sm font-bold flex items-center animate-fade-in pointer-events-auto">
                        <DynamicIcon name="ShareIcon" className="w-4 h-4 mr-2" />
                        {connectionSourceId ? 'Выберите второе устройство' : 'Выберите первое устройство'}
                        <button onClick={() => { setIsConnecting(false); setConnectionSourceId(null); }} className="ml-3 hover:text-gray-200">
                            <DynamicIcon name="XMarkIcon" className="w-4 h-4" />
                        </button>
                    </div>
                )}

                <NetworkMapCanvas
                    state={state}
                    libraryItems={libraryItems}
                    transform={transform}
                    setTransform={setTransform}
                    onDrop={handleDrop}

                    // Multi-select props
                    selectedElementIds={selectedElementIds}
                    onSelectElements={selectElements}
                    onClearSelection={clearSelection}
                    onMoveElements={(moves, skipHistory) => {
                        // Handle generic moves. For single-element resize (which passes w/h), 
                        // updateElement is preferred, but moveElements handles bulk x/y safely.
                        if (moves.length === 1 && (moves[0] as any).width) {
                            const m = moves[0] as any;
                            updateElement(m.id, { x: m.x, y: m.y, width: m.width, height: m.height });
                        } else {
                            moveElements(moves, skipHistory);
                        }
                    }}
                    onDeleteElements={removeElements}
                    onCopy={copySelection}
                    onPaste={pasteSelection}
                    onUndo={undo}
                    onRedo={redo}

                    onSelectConnection={setSelectedConnectionId}
                    selectedConnectionId={selectedConnectionId}

                    isConnecting={isConnecting}
                    connectionSourceId={connectionSourceId}
                    onConnectionClick={handleConnectionClick}
                    highlightedChain={highlightedChain}
                    onConnectionUpdate={(id, updates, skipHistory) => updateConnection(id, updates, skipHistory)}
                />

                <NetworkMapToolbar
                    zoomLevel={transform.k}
                    onZoomIn={() => setTransform({ ...transform, k: Math.min(4, transform.k + 0.25) })}
                    onZoomOut={() => setTransform({ ...transform, k: Math.max(0.25, transform.k - 0.25) })}
                    onResetZoom={() => setTransform({ x: 0, y: 0, k: 1 })}
                    onSave={handleSave}
                    isSaving={isSaving}
                    isConnecting={isConnecting}
                    onToggleConnectionMode={() => {
                        setIsConnecting(!isConnecting);
                        setConnectionSourceId(null);
                        clearSelection();
                        setSelectedConnectionId(null);
                    }}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onUndo={undo}
                    onRedo={redo}
                    onExport={handleExport}
                />
            </div>

            {selectedElement && (
                <NetworkMapElementPanel
                    element={selectedElement}
                    state={state}
                    libraryItems={libraryItems}
                    equipmentList={equipmentList}
                    onUpdate={updateElement}
                    onDelete={removeElement}
                    onClose={clearSelection}
                    onSelectElement={(id) => selectElements([id], false)}
                    onRemoveConnection={removeConnection}
                    onUpdateConnection={updateConnection}
                />
            )}

            {connectionModalData && sourceElement && targetElement && (
                <PortSelectionModal
                    isOpen={!!connectionModalData}
                    onClose={() => setConnectionModalData(null)}
                    onConfirm={handleConnectionConfirm}
                    sourceElement={sourceElement}
                    targetElement={targetElement}
                    state={state}
                />
            )}

            <PortCountSelectModal
                isOpen={!!pendingDrop}
                onClose={() => setPendingDrop(null)}
                onConfirm={confirmPortSelection}
                itemName={pendingItemName}
            />
        </div>
    );
};

export default NetworkMapPage;
