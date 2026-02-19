
export type ElementCategory = 'plan' | 'network' | 'device' | 'server' | 'custom';

export interface MapElement {
    id: string;
    type: string; // Key from library OR custom_icon_ID
    category: ElementCategory;
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    ip?: string;
    vlan?: string; // Device level VLAN
    layer: 'background' | 'default';
    color?: string; // Icon color
    portCount: number; // Current configured ports
    ports: Record<string, NetworkPort>; // portId -> Port Data
    linkedEquipmentId?: string; // Link to real inventory item
}

export interface NetworkPort {
    id: string;
    vlan?: string; // Port level VLAN
}

export interface Connection {
    id: string;
    from: { elementId: string; portId: string };
    to: { elementId: string; portId: string };
    color: string;
    label?: string;
    waypoints?: { x: number; y: number }[]; // Array of waypoints in canvas coordinates
}

export interface CustomIcon {
    id: string;
    name: string;
    dataUrl: string; // Base64
    category: ElementCategory;
    hasPorts: boolean; // Replaces portCount default
}

export interface MapMeta {
    id: string;
    name: string;
    lastUpdated: string;
}

export interface NetworkMapState {
    mapMeta: MapMeta;
    elements: MapElement[];
    connections: Connection[];
    customIcons: CustomIcon[];
}

export interface LibraryItem {
    type: string;
    label: string;
    icon: string; 
    category: ElementCategory;
    hasPorts: boolean; // Determines if port modal is shown
    defaultSize: { w: number; h: number };
}
