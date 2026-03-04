
import { apiFetch } from '@/services/api/client';
import { NetworkMapState } from '@/types/networkMapTypes';

const defaultMap: NetworkMapState = {
    mapMeta: {
        id: 'default',
        name: 'Главный офис',
        lastUpdated: new Date().toISOString()
    },
    elements: [],
    connections: [],
    customIcons: []
};

export const loadMap = async (): Promise<NetworkMapState> => {
    try {
        const data = await apiFetch<any>('/network');
        if (data && data.nodes) {
            return {
                mapMeta: { id: 'default', name: 'Главный офис', lastUpdated: new Date().toISOString() },
                elements: data.nodes.map((n: any) => ({
                    ...n,
                    ports: n.ports || {},
                    portCount: n.port_count || 0,
                    layer: n.layer || 'default',
                    category: n.category || 'network',
                    linkedEquipmentId: n.equipment_id
                })),
                connections: data.links.map((l: any) => ({
                    id: l.id,
                    from: { elementId: l.fromnodeid, portId: l.from_port_id || '1' },
                    to: { elementId: l.tonodeid, portId: l.to_port_id || '1' },
                    color: l.color,
                    label: l.label,
                    waypoints: l.waypoints || []
                })),
                customIcons: []
            };
        }
    } catch (e) {
        console.error("Map load failed from backend, using default", e);
    }
    return defaultMap;
};

export const saveMap = async (state: NetworkMapState): Promise<boolean> => {
    try {
        const payload = {
            nodes: state.elements.map(el => ({
                id: el.id,
                type: el.type,
                x: Math.round(el.x),
                y: Math.round(el.y),
                width: el.width,
                height: el.height,
                label: el.label,
                color: el.color || '#94A3B8',
                rotation: 0,
                ip: el.ip || '',
                equipment_id: el.linkedEquipmentId,
                category: el.category,
                layer: el.layer,
                vlan: el.vlan,
                port_count: el.portCount,
                ports: el.ports
            })),
            links: state.connections.map(conn => ({
                id: conn.id,
                fromNodeId: conn.from.elementId,
                toNodeId: conn.to.elementId,
                type: 'copper',
                color: conn.color,
                from_port_id: conn.from.portId,
                to_port_id: conn.to.portId,
                label: conn.label,
                waypoints: conn.waypoints
            })),
            walls: [] // Walls not supported in current UI state
        };

        await apiFetch('/network', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        return true;
    } catch (e) {
        console.error("Map save failed to backend", e);
        return false;
    }
};
