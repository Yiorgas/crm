
import { useState, useEffect, useRef } from 'react';
import { NetworkMapState, MapElement, Connection } from '../types/networkMapTypes';
import { getDistanceToSegment, applySnapping, toWorld } from '../utils/networkMapUtils';

interface UseNetworkMapCanvasLogicProps {
    state: NetworkMapState;
    transform: { x: number; y: number; k: number };
    setTransform: (t: { x: number; y: number; k: number }) => void;
    onDrop: (e: React.DragEvent, x: number, y: number) => void;

    selectedElementIds: Set<string>;
    onSelectElements: (ids: string[], append: boolean) => void;
    onClearSelection: () => void;
    onMoveElements: (moves: { id: string, x: number, y: number }[], skipHistory?: boolean) => void;
    onDeleteElements: (ids: string[]) => void;
    onCopy: () => void;
    onPaste: () => void;
    onUndo: () => void;
    onRedo: () => void;

    onSelectConnection: (id: string | null) => void;
    isConnecting: boolean;
    onConnectionClick: (targetId: string) => void;
    onConnectionUpdate: (id: string, updates: Partial<Connection>, skipHistory?: boolean) => void;
}

const SNAP_THRESHOLD = 10;

export const useNetworkMapCanvasLogic = ({
    state, transform, setTransform, onDrop,
    selectedElementIds, onSelectElements, onClearSelection, onMoveElements, onDeleteElements, onCopy, onPaste, onUndo, onRedo,
    onSelectConnection,
    isConnecting, onConnectionClick, onConnectionUpdate
}: UseNetworkMapCanvasLogicProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [dragState, setDragState] = useState<{
        type: 'move' | 'resize' | 'waypoint';
        initialPositions?: Record<string, { x: number, y: number, w?: number, h?: number }>;
        targetId?: string;
        resizeHandle?: string;
        waypointIndex?: number;
        startX: number;
        startY: number;
    } | null>(null);

    const [panState, setPanState] = useState<{ startX: number; startY: number; initialX: number; initialY: number } | null>(null);
    const [isSpacePressed, setIsSpacePressed] = useState(false);

    // Selection Box State
    const [selectionBox, setSelectionBox] = useState<{ startX: number, startY: number, currentX: number, currentY: number } | null>(null);

    // --- ZOOM LOGIC (Non-passive listener) ---
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            const zoomSensitivity = 0.001;
            const delta = -e.deltaY * zoomSensitivity;
            const newK = Math.min(Math.max(0.25, transform.k + delta), 4);

            const rect = container.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            const scaleRatio = newK / transform.k;
            const newX = mouseX - (mouseX - transform.x) * scaleRatio;
            const newY = mouseY - (mouseY - transform.y) * scaleRatio;

            setTransform({ x: newX, y: newY, k: newK });
        };

        container.addEventListener('wheel', handleWheel, { passive: false });
        return () => container.removeEventListener('wheel', handleWheel);
    }, [transform, setTransform]);

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Spacebar Pan Logic
            if (e.code === 'Space' && !e.repeat) {
                // Prevent scrolling page with space
                if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
                    e.preventDefault();
                    setIsSpacePressed(true);
                }
                return;
            }

            // Ignore shortcuts if typing in input
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;

            // Undo / Redo
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                onUndo();
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
                e.preventDefault();
                onRedo();
            }

            // Delete
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (selectedElementIds.size > 0) {
                    onDeleteElements(Array.from(selectedElementIds));
                }
            }

            // Copy / Paste
            if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
                onCopy();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
                onPaste();
            }

            // Escape
            if (e.key === 'Escape') {
                onClearSelection();
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                setIsSpacePressed(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [selectedElementIds, onCopy, onPaste, onDeleteElements, onClearSelection, onUndo, onRedo]);

    const handleMouseDown = (e: React.MouseEvent) => {
        // Panning: Middle Mouse (Button 1) OR Left Click (Button 0) + Spacebar
        if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
            e.preventDefault();
            setPanState({
                startX: e.clientX,
                startY: e.clientY,
                initialX: transform.x,
                initialY: transform.y
            });
            return;
        }

        // Left click on empty space (Selection Box)
        if (e.button === 0 && !dragState && !isConnecting) {
            const worldPos = toWorld(e.nativeEvent.offsetX, e.nativeEvent.offsetY, transform);

            if (!e.shiftKey) {
                onClearSelection();
            }

            setSelectionBox({
                startX: worldPos.x,
                startY: worldPos.y,
                currentX: worldPos.x,
                currentY: worldPos.y
            });
        }
    };

    const handleElementMouseDown = (e: React.MouseEvent, el: MapElement) => {
        // If panning with space, ignore element clicks
        if (isSpacePressed) {
            handleMouseDown(e);
            return;
        }

        e.stopPropagation();
        if (e.button !== 0) return; // Only left click

        if (isConnecting) {
            onConnectionClick(el.id);
        } else {
            const isSelected = selectedElementIds.has(el.id);
            const isMultiSelect = e.shiftKey || e.ctrlKey;

            // Selection Logic
            if (isMultiSelect) {
                onSelectElements([el.id], true); // Toggle/Append
            } else if (!isSelected) {
                onSelectElements([el.id], false); // Replace selection
            }

            // Drag Logic Preparation
            const effectiveSelectionIds = new Set(selectedElementIds);
            if (!isMultiSelect && !isSelected) {
                effectiveSelectionIds.clear();
                effectiveSelectionIds.add(el.id);
            } else if (isMultiSelect && !isSelected) {
                effectiveSelectionIds.add(el.id);
            }

            const initialPositions: Record<string, any> = {};
            state.elements.forEach(item => {
                if (effectiveSelectionIds.has(item.id)) {
                    initialPositions[item.id] = { x: item.x, y: item.y, w: item.width, h: item.height };
                }
            });

            setDragState({
                type: 'move',
                startX: e.clientX,
                startY: e.clientY,
                initialPositions
            });
        }
    };

    const handleResizeMouseDown = (e: React.MouseEvent, el: MapElement, handle: string) => {
        if (isSpacePressed) return;
        e.stopPropagation();
        onSelectElements([el.id], false);
        setDragState({
            type: 'resize',
            resizeHandle: handle,
            targetId: el.id,
            startX: e.clientX,
            startY: e.clientY,
            initialPositions: { [el.id]: { x: el.x, y: el.y, w: el.width, h: el.height } }
        });
    };

    const handleConnectionMouseDown = (e: React.MouseEvent, conn: Connection) => {
        if (isSpacePressed) return;
        e.stopPropagation();
        if (e.button !== 0) return;
        onSelectConnection(conn.id);
    };

    const handleWaypointMouseDown = (e: React.MouseEvent, conn: Connection, index: number) => {
        if (isSpacePressed) return;
        e.stopPropagation();
        if (e.button !== 0) return;
        onSelectConnection(conn.id);
        setDragState({
            type: 'waypoint',
            targetId: conn.id,
            waypointIndex: index,
            startX: e.clientX,
            startY: e.clientY,
            initialPositions: { waypoint: { ...conn.waypoints![index] } }
        });
    };

    const handleWaypointContextMenu = (e: React.MouseEvent, conn: Connection, index: number) => {
        e.preventDefault();
        e.stopPropagation();
        const newWaypoints = [...(conn.waypoints || [])];
        newWaypoints.splice(index, 1);
        onConnectionUpdate(conn.id, { waypoints: newWaypoints });
    };

    const handleConnectionDoubleClick = (e: React.MouseEvent, conn: Connection) => {
        e.stopPropagation();
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const clickPoint = toWorld(e.clientX - rect.left, e.clientY - rect.top, transform);

        const fromEl = state.elements.find(el => el.id === conn.from.elementId);
        const toEl = state.elements.find(el => el.id === conn.to.elementId);
        if (!fromEl || !toEl) return;

        const pStart = { x: fromEl.x + fromEl.width / 2, y: fromEl.y + fromEl.height / 2 };
        const pEnd = { x: toEl.x + toEl.width / 2, y: toEl.y + toEl.height / 2 };

        const points = [pStart, ...(conn.waypoints || []), pEnd];

        let minDist = Infinity;
        let insertIndex = 0;

        for (let i = 0; i < points.length - 1; i++) {
            const dist = getDistanceToSegment(clickPoint, points[i], points[i + 1]);
            if (dist < minDist) {
                minDist = dist;
                insertIndex = i;
            }
        }

        const newWaypoints = [...(conn.waypoints || [])];
        newWaypoints.splice(insertIndex, 0, { x: clickPoint.x, y: clickPoint.y });

        onConnectionUpdate(conn.id, { waypoints: newWaypoints });
    };

    // Shared logic for calculating drag results
    const calculateDragUpdates = (e: MouseEvent, currentDragState: any) => {
        const dx = (e.clientX - currentDragState.startX) / transform.k;
        const dy = (e.clientY - currentDragState.startY) / transform.k;

        // Waypoint Drag
        if (currentDragState.type === 'waypoint' && currentDragState.targetId) {
            const conn = state.connections.find(c => c.id === currentDragState.targetId);
            if (!conn || currentDragState.waypointIndex === undefined) return null;

            const newWaypoints = [...(conn.waypoints || [])];
            const initial = currentDragState.initialPositions?.['waypoint'];
            if (initial && newWaypoints[currentDragState.waypointIndex]) {
                newWaypoints[currentDragState.waypointIndex] = {
                    x: initial.x + dx,
                    y: initial.y + dy
                };
                return { type: 'connection', id: currentDragState.targetId, updates: { waypoints: newWaypoints } };
            }
            return null;
        }

        // Move Elements (Bulk)
        if (currentDragState.type === 'move' && currentDragState.initialPositions) {
            const moves: { id: string, x: number, y: number }[] = [];

            let useSnap = false;
            const ids = Object.keys(currentDragState.initialPositions);
            let snapX: number[] = [];
            let snapY: number[] = [];

            if (ids.length === 1) {
                const el = state.elements.find(e => e.id === ids[0]);
                if (el && el.category === 'plan') {
                    useSnap = true;
                    state.elements.forEach(other => {
                        if (other.id !== el.id && other.category === 'plan') {
                            snapX.push(other.x, other.x + other.width);
                            snapY.push(other.y, other.y + other.height);
                        }
                    });
                }
            }

            Object.entries(currentDragState.initialPositions).forEach(([id, initial]) => {
                const initPos = initial as { x: number, y: number };
                let newX = initPos.x + dx;
                let newY = initPos.y + dy;

                if (useSnap) {
                    const el = state.elements.find(e => e.id === id)!;
                    const snappedLeft = applySnapping(newX, snapX, SNAP_THRESHOLD);
                    if (snappedLeft !== newX) newX = snappedLeft;
                    else {
                        const snappedRight = applySnapping(newX + el.width, snapX, SNAP_THRESHOLD);
                        if (snappedRight !== newX + el.width) newX = snappedRight - el.width;
                    }
                    const snappedTop = applySnapping(newY, snapY, SNAP_THRESHOLD);
                    if (snappedTop !== newY) newY = snappedTop;
                    else {
                        const snappedBottom = applySnapping(newY + el.height, snapY, SNAP_THRESHOLD);
                        if (snappedBottom !== newY + el.height) newY = snappedBottom - el.height;
                    }
                }

                moves.push({ id, x: newX, y: newY });
            });

            return { type: 'elements', moves };
        }

        // Resize Element (Single)
        if (currentDragState.type === 'resize' && currentDragState.resizeHandle && currentDragState.targetId) {
            const { resizeHandle: handle, initialPositions } = currentDragState;
            const initial = initialPositions![currentDragState.targetId];
            let { x, y, w, h } = initial;

            w = w ?? 50;
            h = h ?? 50;

            if (handle!.includes('e')) w += dx;
            if (handle!.includes('w')) { x += dx; w -= dx; }
            if (handle!.includes('s')) h += dy;
            if (handle!.includes('n')) { y += dy; h -= dy; }

            if (w < 20) w = 20;
            if (h < 20) h = 20;

            // Treat resize as a move+size update
            return { type: 'elements', moves: [{ id: currentDragState.targetId, x, y, width: w, height: h }] };
        }

        return null;
    };

    const handleGlobalMouseMove = (e: MouseEvent) => {
        // 1. Box Selection Logic
        if (selectionBox) {
            const worldPos = toWorld(e.offsetX, e.offsetY, transform);
            setSelectionBox(prev => prev ? { ...prev, currentX: worldPos.x, currentY: worldPos.y } : null);
            return;
        }

        // 2. Pan Logic
        if (panState) {
            setTransform({
                ...transform,
                x: panState.initialX + (e.clientX - panState.startX),
                y: panState.initialY + (e.clientY - panState.startY)
            });
            return;
        }

        // 3. Drag Logic (Transient Updates - No History)
        if (dragState) {
            const result = calculateDragUpdates(e, dragState);
            if (result) {
                if (result.type === 'elements') {
                    // Update WITHOUT history during drag
                    (onMoveElements as any)(result.moves, true);
                } else if (result.type === 'connection') {
                    // Update WITHOUT history during drag
                    onConnectionUpdate(result.id, result.updates, true);
                }
            }
        }
    };

    const handleGlobalMouseUp = (e: MouseEvent) => {
        if (selectionBox) {
            const x1 = Math.min(selectionBox.startX, selectionBox.currentX);
            const x2 = Math.max(selectionBox.startX, selectionBox.currentX);
            const y1 = Math.min(selectionBox.startY, selectionBox.currentY);
            const y2 = Math.max(selectionBox.startY, selectionBox.currentY);

            const selectedIds: string[] = [];
            state.elements.forEach(el => {
                const elRight = el.x + el.width;
                const elBottom = el.y + el.height;
                if (el.x < x2 && elRight > x1 && el.y < y2 && elBottom > y1) {
                    selectedIds.push(el.id);
                }
            });
            onSelectElements(selectedIds, false);
            setSelectionBox(null);
        }

        // Final Commit Logic (Add to History)
        if (dragState) {
            // Recalculate final position to ensure we commit exactly where we dropped
            const result = calculateDragUpdates(e, dragState);

            // Only commit if actual movement occurred (simple check: result is not null)
            // Ideally check dx/dy, but reusing calculation is safer.
            if (result) {
                if (result.type === 'elements') {
                    // Update WITH history on drop
                    (onMoveElements as any)(result.moves, false);
                } else if (result.type === 'connection') {
                    // Update WITH history on drop
                    onConnectionUpdate(result.id, result.updates, false);
                }
            }
        }

        setPanState(null);
        setDragState(null);
    };

    useEffect(() => {
        window.addEventListener('mousemove', handleGlobalMouseMove);
        window.addEventListener('mouseup', handleGlobalMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleGlobalMouseMove);
            window.removeEventListener('mouseup', handleGlobalMouseUp);
        };
    }, [panState, dragState, transform, state.elements, selectionBox]);

    const handleDropInternal = (e: React.DragEvent) => {
        e.preventDefault();
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const world = toWorld(e.clientX - rect.left, e.clientY - rect.top, transform);
        onDrop(e, world.x, world.y);
    };

    return {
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
    };
};
