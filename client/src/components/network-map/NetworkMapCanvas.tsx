import * as React from 'react';
import { NetworkMapState, MapElement, Connection, LibraryItem } from '../../types/networkMapTypes';
import DynamicIcon from '../icons';
import { useNetworkMapCanvasLogic } from '../../hooks/useNetworkMapCanvasLogic';
import { generateSmoothPath } from '../../utils/networkMapUtils';

interface CanvasProps {
    state: NetworkMapState;
    libraryItems: LibraryItem[];
    transform: { x: number; y: number; k: number };
    setTransform: (t: { x: number; y: number; k: number }) => void;
    onDrop: (e: React.DragEvent, x: number, y: number) => void;

    // Multi-select props
    selectedElementIds: Set<string>;
    onSelectElements: (ids: string[], append: boolean) => void;
    onClearSelection: () => void;
    // Updated signature to support skipping history
    onMoveElements: (moves: { id: string, x: number, y: number }[], skipHistory?: boolean) => void;
    onDeleteElements: (ids: string[]) => void;
    onCopy: () => void;
    onPaste: () => void;

    // Undo/Redo
    onUndo: () => void;
    onRedo: () => void;

    onSelectConnection: (id: string | null) => void;
    selectedConnectionId: string | null;

    isConnecting: boolean;
    connectionSourceId: string | null;
    onConnectionClick: (targetId: string) => void;
    highlightedChain: { nodes: Set<string>; links: Set<string>; upstream: Set<string>; downstream: Set<string> };
    // Updated signature to support skipping history
    onConnectionUpdate: (id: string, updates: Partial<Connection>, skipHistory?: boolean) => void;
}

const CORNER_RADIUS = 16; // Radius for smoothing corners

const NetworkMapCanvas: React.FC<CanvasProps> = (props) => {
    const {
        state, transform, selectedElementIds, selectedConnectionId,
        connectionSourceId, highlightedChain, libraryItems
    } = props;

    const {
        containerRef,
        dragState,
        panState,
        isSpacePressed,
        selectionBox,
        handleMouseDown,
        handleElementMouseDown,
        handleResizeMouseDown,
        handleConnectionMouseDown,
        handleWaypointMouseDown,
        handleWaypointContextMenu,
        handleConnectionDoubleClick,
        handleDropInternal
    } = useNetworkMapCanvasLogic(props);

    const getIcon = (type: string) => {
        const customIcon = state.customIcons.find(ci => ci.id === type);
        if (customIcon) return { type: 'custom', url: customIcon.dataUrl };
        const item = libraryItems.find(i => i.type === type);
        if (item?.customIconUrl) return { type: 'custom', data: item.customIconUrl };
        return { type: 'standard', data: item?.icon || 'StopIcon' };
    };

    const NormalizedIcon = ({ type, width, height, color }: { type: string, width: number, height: number, color?: string }) => {
        const iconInfo = getIcon(type);
        // Standard icons always need a color, custom icons only tint if color is explicitly set
        const stdColor = color || '#9CA3AF';

        return (
            <foreignObject width={width} height={height} style={{ pointerEvents: 'none' }}>
                <div className="w-full h-full flex items-center justify-center p-1">
                    {iconInfo.type === 'custom' ? (
                        <div className="relative w-full h-full">
                            {/* Base image preserving all original colors and details */}
                            <img
                                src={iconInfo.data}
                                alt=""
                                className="w-full h-full object-contain"
                            />
                            {/* Color overlay that preserves luminosity (shadows/highlights) using mix-blend-mode */}
                            {color && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        backgroundColor: color,
                                        mixBlendMode: 'color', // Tints the image hue/sat without blowing out lightness
                                        WebkitMaskImage: `url(${iconInfo.data})`,
                                        maskImage: `url(${iconInfo.data})`,
                                        WebkitMaskSize: 'contain',
                                        maskSize: 'contain',
                                        WebkitMaskRepeat: 'no-repeat',
                                        maskRepeat: 'no-repeat',
                                        WebkitMaskPosition: 'center',
                                        maskPosition: 'center',
                                    }}
                                />
                            )}
                        </div>
                    ) : (
                        <DynamicIcon
                            name={iconInfo.data as any}
                            style={{ width: '100%', height: '100%', color: stdColor }}
                        />
                    )}
                </div>
            </foreignObject>
        );
    };

    const getCursorClass = () => {
        if (panState || isSpacePressed) return 'cursor-grab active:cursor-grabbing';
        if (dragState?.type === 'waypoint') return 'cursor-grabbing';
        if (dragState?.type === 'move') return 'cursor-move';
        return 'cursor-default';
    };

    return (
        <div
            id="network-map-canvas" // ID added for export functionality
            ref={containerRef}
            className={`flex-grow h-full bg-gray-50 dark:bg-gray-900 relative overflow-hidden ${getCursorClass()}`}
            onMouseDown={handleMouseDown}
            onDragOver={e => e.preventDefault()}
            onDrop={handleDropInternal}
            tabIndex={0}
        >
            {/* SVG Layer */}
            <svg className="w-full h-full block pointer-events-none">
                <defs>
                    <pattern id="grid" width={20 * transform.k} height={20 * transform.k} patternUnits="userSpaceOnUse">
                        <path d={`M ${20 * transform.k} 0 L 0 0 0 ${20 * transform.k}`} fill="none" stroke="currentColor" className="text-gray-200 dark:text-slate-800" strokeWidth={1} />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />

                <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>

                    {/* Layer 1: Background (Plan) */}
                    {state.elements.filter(e => e.layer === 'background').map(el => {
                        const isSelected = selectedElementIds.has(el.id);
                        let fill = isSelected ? '#E0F2FE' : '#FFFFFF';
                        let stroke = isSelected ? '#3B82F6' : '#374151';
                        let strokeWidth = 2;

                        if (el.type === 'wall') {
                            fill = isSelected ? '#4B5563' : '#1F2937';
                            stroke = isSelected ? '#3B82F6' : '#111827';
                        } else if (el.type === 'window') {
                            fill = isSelected ? '#BAE6FD' : '#F0F9FF';
                            stroke = isSelected ? '#3B82F6' : '#0EA5E9';
                        }

                        return (
                            <g
                                key={el.id}
                                transform={`translate(${el.x}, ${el.y})`}
                                className={isSpacePressed ? "pointer-events-none" : "pointer-events-auto cursor-pointer"}
                                onMouseDown={(e) => handleElementMouseDown(e, el)}
                            >
                                <rect
                                    width={el.width}
                                    height={el.height}
                                    fill={fill}
                                    stroke={stroke}
                                    strokeWidth={strokeWidth}
                                    className="transition-colors duration-150"
                                />
                                {el.type === 'wall' ? null : (
                                    <NormalizedIcon type={el.type} width={el.width} height={el.height} color={el.color} />
                                )}

                                {isSelected && selectedElementIds.size === 1 && !isSpacePressed && (
                                    <>
                                        <circle cx={el.width} cy={el.height} r={4} fill="#3b82f6" className="cursor-se-resize" onMouseDown={(e) => handleResizeMouseDown(e, el, 'se')} />
                                    </>
                                )}
                            </g>
                        );
                    })}

                    {/* Layer 2: Connections */}
                    {state.connections.map(conn => {
                        const fromEl = state.elements.find(e => e.id === conn.from.elementId);
                        const toEl = state.elements.find(e => e.id === conn.to.elementId);
                        if (!fromEl || !toEl) return null;

                        const x1 = fromEl.x + fromEl.width / 2;
                        const y1 = fromEl.y + fromEl.height / 2;
                        const x2 = toEl.x + toEl.width / 2;
                        const y2 = toEl.y + toEl.height / 2;

                        let strokeColor = conn.color;
                        let strokeWidth = 2;

                        const isConnSelected = selectedConnectionId === conn.id;

                        if (highlightedChain.links.has(conn.id)) {
                            strokeWidth = 4;
                            if (highlightedChain.upstream.has(conn.id)) strokeColor = '#3B82F6';
                            else if (highlightedChain.downstream.has(conn.id)) strokeColor = '#F59E0B';
                            else strokeColor = '#10B981';
                        } else if (isConnSelected) {
                            strokeColor = '#F59E0B';
                            strokeWidth = 3;
                        }

                        const points = [
                            { x: x1, y: y1 },
                            ...(conn.waypoints || []),
                            { x: x2, y: y2 }
                        ];

                        const pathD = generateSmoothPath(points, CORNER_RADIUS);

                        return (
                            <g key={conn.id}>
                                <path
                                    d={pathD}
                                    stroke={strokeColor}
                                    strokeWidth={strokeWidth}
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="pointer-events-none transition-colors duration-150"
                                    style={{ filter: isConnSelected ? 'drop-shadow(0 0 2px rgba(0,0,0,0.3))' : 'none' }}
                                />
                                <path
                                    d={pathD}
                                    stroke="transparent"
                                    strokeWidth={12}
                                    fill="none"
                                    className={isSpacePressed ? "pointer-events-none" : "pointer-events-auto cursor-pointer"}
                                    onMouseDown={(e) => handleConnectionMouseDown(e, conn)}
                                    onDoubleClick={(e) => handleConnectionDoubleClick(e, conn)}
                                />
                                {isConnSelected && !isSpacePressed && conn.waypoints?.map((wp, idx) => (
                                    <circle
                                        key={idx}
                                        cx={wp.x}
                                        cy={wp.y}
                                        r={6}
                                        fill="white"
                                        stroke={conn.color}
                                        strokeWidth={2}
                                        className="pointer-events-auto cursor-grab active:cursor-grabbing"
                                        onMouseDown={(e) => handleWaypointMouseDown(e, conn, idx)}
                                        onContextMenu={(e) => handleWaypointContextMenu(e, conn, idx)}
                                    />
                                ))}
                            </g>
                        );
                    })}

                    {/* Layer 3: Devices */}
                    {state.elements.filter(e => e.layer === 'default').map(el => {
                        const isSelected = selectedElementIds.has(el.id);
                        const isSource = connectionSourceId === el.id;
                        const isInChain = highlightedChain.nodes.has(el.id);

                        let strokeColor = 'transparent';
                        if (isSelected) strokeColor = '#3B82F6';
                        else if (isSource) strokeColor = '#F59E0B';
                        else if (isInChain) strokeColor = '#10B981';

                        return (
                            <g
                                key={el.id}
                                transform={`translate(${el.x}, ${el.y})`}
                                className={isSpacePressed ? "pointer-events-none" : "pointer-events-auto cursor-grab active:cursor-grabbing"}
                                onMouseDown={(e) => handleElementMouseDown(e, el)}
                            >
                                {(isSelected || isSource || isInChain) && (
                                    <rect x={-4} y={-4} width={el.width + 8} height={el.height + 8} rx={8} fill="none" stroke={strokeColor} strokeWidth={2} className="animate-pulse" />
                                )}
                                <rect width={el.width} height={el.height} rx={4} fill="#FFFFFF" className="dark:fill-slate-800 shadow-sm" />
                                <NormalizedIcon type={el.type} width={el.width} height={el.height} color={el.color} />
                                <text x={el.width / 2} y={el.height + 14} textAnchor="middle" className="text-[10px] fill-gray-700 dark:fill-gray-300 font-sans pointer-events-none select-none">{el.label}</text>
                            </g>
                        );
                    })}

                    {/* Selection Box Overlay */}
                    {selectionBox && (
                        <rect
                            x={Math.min(selectionBox.startX, selectionBox.currentX)}
                            y={Math.min(selectionBox.startY, selectionBox.currentY)}
                            width={Math.abs(selectionBox.currentX - selectionBox.startX)}
                            height={Math.abs(selectionBox.currentY - selectionBox.startY)}
                            fill="rgba(59, 130, 246, 0.1)"
                            stroke="#3B82F6"
                            strokeWidth={1}
                            vectorEffect="non-scaling-stroke"
                        />
                    )}
                </g>
            </svg>

            <div className="absolute bottom-4 left-4 bg-white/80 dark:bg-black/50 px-2 py-1 rounded text-xs text-text-secondary pointer-events-none">
                {Math.round(transform.k * 100)}% | Selected: {selectedElementIds.size}
            </div>
        </div>
    );
};

export default NetworkMapCanvas;
