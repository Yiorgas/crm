
import { LibraryItem } from '../types/networkMapTypes';

export const LIBRARY_ITEMS: LibraryItem[] = [
    // ==================================================================================
    // 1. BUILDING PLAN (hasPorts: false)
    // ==================================================================================
    
    // Structural
    { type: 'wall_solid', label: 'Стена (Монолит)', icon: 'WallIcon', category: 'plan', hasPorts: false, defaultSize: { w: 120, h: 10 } },
    { type: 'wall_glass', label: 'Стена (Стекло)', icon: 'WindowIcon', category: 'plan', hasPorts: false, defaultSize: { w: 120, h: 5 } },
    { type: 'column_sq', label: 'Колонна (Квадрат)', icon: 'WallIcon', category: 'plan', hasPorts: false, defaultSize: { w: 40, h: 40 } },
    { type: 'column_rd', label: 'Колонна (Круг)', icon: 'RecordIcon' as any, category: 'plan', hasPorts: false, defaultSize: { w: 40, h: 40 } },
    
    // Doors & Windows
    { type: 'door_s', label: 'Дверь (1 створка)', icon: 'DoorOpenIcon', category: 'plan', hasPorts: false, defaultSize: { w: 60, h: 60 } },
    { type: 'door_d', label: 'Дверь (2 створки)', icon: 'DoorIcon', category: 'plan', hasPorts: false, defaultSize: { w: 100, h: 60 } },
    { type: 'window', label: 'Окно', icon: 'WindowIcon', category: 'plan', hasPorts: false, defaultSize: { w: 80, h: 10 } },
    { type: 'stairs', label: 'Лестница', icon: 'StairsIcon', category: 'plan', hasPorts: false, defaultSize: { w: 80, h: 80 } },
    { type: 'elevator', label: 'Лифт', icon: 'ElevatorIcon', category: 'plan', hasPorts: false, defaultSize: { w: 80, h: 80 } },

    // Furniture
    { type: 'desk_std', label: 'Стол рабочий', icon: 'DeskIcon', category: 'plan', hasPorts: false, defaultSize: { w: 100, h: 60 } },
    { type: 'desk_l', label: 'Стол угловой', icon: 'DeskIcon', category: 'plan', hasPorts: false, defaultSize: { w: 120, h: 120 } },
    { type: 'desk_meet', label: 'Стол переговорный', icon: 'DeskIcon', category: 'plan', hasPorts: false, defaultSize: { w: 160, h: 80 } },
    { type: 'chair_off', label: 'Кресло офисное', icon: 'UserCircleIcon', category: 'plan', hasPorts: false, defaultSize: { w: 40, h: 40 } },
    { type: 'chair_sof', label: 'Диван', icon: 'SofaIcon', category: 'plan', hasPorts: false, defaultSize: { w: 100, h: 50 } },
    { type: 'cabinet', label: 'Шкаф архивный', icon: 'CabinetIcon', category: 'plan', hasPorts: false, defaultSize: { w: 80, h: 40 } },
    { type: 'shelf', label: 'Стеллаж', icon: 'ShelfIcon', category: 'plan', hasPorts: false, defaultSize: { w: 100, h: 30 } },
    
    // Zones
    { type: 'plant', label: 'Растение', icon: 'PlantIcon', category: 'plan', hasPorts: false, defaultSize: { w: 40, h: 40 } },
    { type: 'kitchen', label: 'Кухня/Кофе', icon: 'CoffeeIcon', category: 'plan', hasPorts: false, defaultSize: { w: 60, h: 60 } },
    { type: 'wc', label: 'Санузел', icon: 'ToiletIcon', category: 'plan', hasPorts: false, defaultSize: { w: 60, h: 60 } },
    { type: 'server_room_zone', label: 'Зона серверной', icon: 'ServerStackIcon', category: 'plan', hasPorts: false, defaultSize: { w: 200, h: 150 } },

    // ==================================================================================
    // 2. DEVICES (hasPorts: true)
    // ==================================================================================

    // Computers
    { type: 'pc', label: 'ПК (Tower)', icon: 'ComputerDesktopIcon', category: 'device', hasPorts: true, defaultSize: { w: 50, h: 50 } },
    { type: 'aio', label: 'Моноблок', icon: 'Monitor', category: 'device', hasPorts: true, defaultSize: { w: 60, h: 40 } },
    { type: 'laptop', label: 'Ноутбук', icon: 'LaptopIcon', category: 'device', hasPorts: true, defaultSize: { w: 50, h: 40 } },
    { type: 'tablet', label: 'Планшет', icon: 'TabletIcon', category: 'device', hasPorts: true, defaultSize: { w: 40, h: 50 } },
    { type: 'monitor', label: 'Монитор', icon: 'Monitor', category: 'device', hasPorts: true, defaultSize: { w: 60, h: 40 } },
    { type: 'thin_client', label: 'Тонкий клиент', icon: 'CpuChipIcon', category: 'device', hasPorts: true, defaultSize: { w: 30, h: 30 } },

    // Office Equipment
    { type: 'printer_lj', label: 'Принтер (Laser)', icon: 'PrinterIcon', category: 'device', hasPorts: true, defaultSize: { w: 60, h: 60 } },
    { type: 'mfp', label: 'МФУ (A4/A3)', icon: 'PrinterIcon', category: 'device', hasPorts: true, defaultSize: { w: 70, h: 70 } },
    { type: 'scanner', label: 'Сканер', icon: 'ScannerIcon', category: 'device', hasPorts: true, defaultSize: { w: 60, h: 40 } },
    { type: 'plotter', label: 'Плоттер', icon: 'PrinterIcon', category: 'device', hasPorts: true, defaultSize: { w: 100, h: 50 } },
    { type: 'shredder', label: 'Шредер', icon: 'ShredderIcon', category: 'device', hasPorts: true, defaultSize: { w: 40, h: 50 } },
    { type: 'projector', label: 'Проектор', icon: 'ProjectorIcon', category: 'device', hasPorts: true, defaultSize: { w: 50, h: 30 } },
    { type: 'tv', label: 'ТВ / Панель', icon: 'TvIcon', category: 'device', hasPorts: true, defaultSize: { w: 80, h: 50 } },
    { type: 'phone_ip', label: 'IP Телефон', icon: 'PhoneIcon', category: 'device', hasPorts: true, defaultSize: { w: 40, h: 40 } },
    { type: 'phone_conf', label: 'Конф. телефон', icon: 'PhoneIcon', category: 'device', hasPorts: true, defaultSize: { w: 50, h: 50 } },

    // Peripherals
    { type: 'webcam', label: 'Веб-камера', icon: 'WebcamIcon', category: 'device', hasPorts: true, defaultSize: { w: 30, h: 30 } },
    { type: 'headset', label: 'Гарнитура', icon: 'HeadphonesIcon', category: 'device', hasPorts: true, defaultSize: { w: 30, h: 30 } },
    { type: 'mic', label: 'Микрофон', icon: 'MicIcon', category: 'device', hasPorts: true, defaultSize: { w: 20, h: 40 } },

    // Specialized
    { type: 'pos', label: 'POS Терминал', icon: 'PosTerminalIcon', category: 'device', hasPorts: true, defaultSize: { w: 50, h: 50 } },
    { type: 'barcode', label: 'Сканер ШК', icon: 'BarcodeScannerIcon', category: 'device', hasPorts: true, defaultSize: { w: 30, h: 30 } },
    { type: 'kiosk', label: 'Инфокиоск', icon: 'KioskIcon', category: 'device', hasPorts: true, defaultSize: { w: 60, h: 100 } },
    { type: 'atm', label: 'Банкомат', icon: 'AtmIcon', category: 'device', hasPorts: true, defaultSize: { w: 70, h: 100 } },

    // ==================================================================================
    // 3. NETWORK (hasPorts: true)
    // ==================================================================================

    // Active
    { type: 'router', label: 'Роутер', icon: 'RouterIcon', category: 'network', hasPorts: true, defaultSize: { w: 60, h: 60 } },
    { type: 'switch_l2', label: 'Switch L2', icon: 'SwitchIcon', category: 'network', hasPorts: true, defaultSize: { w: 100, h: 40 } },
    { type: 'switch_l3', label: 'Switch L3', icon: 'L3SwitchIcon', category: 'network', hasPorts: true, defaultSize: { w: 100, h: 50 } },
    { type: 'firewall', label: 'Firewall / UTM', icon: 'FirewallIcon', category: 'network', hasPorts: true, defaultSize: { w: 60, h: 60 } },
    { type: 'load_bal', label: 'Load Balancer', icon: 'LoadBalancerIcon', category: 'network', hasPorts: true, defaultSize: { w: 60, h: 40 } },
    { type: 'vpn_gw', label: 'VPN Шлюз', icon: 'VpnIcon', category: 'network', hasPorts: true, defaultSize: { w: 50, h: 50 } },
    { type: 'media_conv', label: 'Медиаконвертер', icon: 'ArrowsRightLeftIcon', category: 'network', hasPorts: true, defaultSize: { w: 40, h: 30 } },

    // Wireless
    { type: 'wifi_ap', label: 'Wi-Fi AP', icon: 'WifiIcon', category: 'network', hasPorts: true, defaultSize: { w: 50, h: 50 } },
    { type: 'wifi_mesh', label: 'Mesh Node', icon: 'WifiIcon', category: 'network', hasPorts: true, defaultSize: { w: 40, h: 40 } },
    { type: 'antenna', label: 'Антенна', icon: 'AntennaIcon', category: 'network', hasPorts: true, defaultSize: { w: 20, h: 60 } },
    { type: 'wlc', label: 'WLAN Контроллер', icon: 'WlanControllerIcon', category: 'network', hasPorts: true, defaultSize: { w: 60, h: 40 } },

    // Passive
    { type: 'patch_24', label: 'Patch Panel', icon: 'PatchPanelIcon', category: 'network', hasPorts: true, defaultSize: { w: 100, h: 20 } },
    { type: 'socket_rj45', label: 'Розетка RJ45', icon: 'SocketIcon', category: 'network', hasPorts: true, defaultSize: { w: 30, h: 30 } },
    { type: 'socket_pwr', label: 'Розетка 220V', icon: 'SocketPowerIcon', category: 'network', hasPorts: true, defaultSize: { w: 30, h: 30 } },
    { type: 'rack_Cab', label: 'Шкаф 19"', icon: 'ServerRackIcon', category: 'network', hasPorts: false, defaultSize: { w: 80, h: 80 } }, // Racks usually house equipment, but don't have ports themselves in this simplified map (unless it's a smart rack)
    { type: 'cable_tray', label: 'Кабель-канал', icon: 'CableTrayIcon', category: 'network', hasPorts: false, defaultSize: { w: 100, h: 20 } },

    // Security
    { type: 'camera_dome', label: 'Камера (Купол)', icon: 'CctvIcon', category: 'network', hasPorts: true, defaultSize: { w: 40, h: 40 } },
    { type: 'camera_bullet', label: 'Камера (Улица)', icon: 'VideoCameraIcon', category: 'network', hasPorts: true, defaultSize: { w: 50, h: 30 } },
    { type: 'nvr', label: 'Видеорегистратор', icon: 'HciIcon', category: 'network', hasPorts: true, defaultSize: { w: 60, h: 40 } },
    { type: 'access_ctrl', label: 'СКУД Контроллер', icon: 'LockClosedIcon', category: 'network', hasPorts: true, defaultSize: { w: 40, h: 50 } },
    { type: 'turnstile', label: 'Турникет', icon: 'TurnstileIcon', category: 'network', hasPorts: true, defaultSize: { w: 60, h: 60 } },

    // ==================================================================================
    // 4. SERVER & INFRASTRUCTURE (hasPorts: true)
    // ==================================================================================

    // Servers
    { type: 'srv_rack', label: 'Сервер (Rack 1U)', icon: 'ServerStackIcon', category: 'server', hasPorts: true, defaultSize: { w: 100, h: 30 } },
    { type: 'srv_tower', label: 'Сервер (Tower)', icon: 'ServerStackIcon', category: 'server', hasPorts: true, defaultSize: { w: 50, h: 80 } },
    { type: 'blade_chassis', label: 'Blade Chassis', icon: 'BladeChassisIcon', category: 'server', hasPorts: true, defaultSize: { w: 100, h: 120 } },
    { type: 'nas', label: 'NAS Storage', icon: 'NasIcon', category: 'server', hasPorts: true, defaultSize: { w: 50, h: 60 } },
    { type: 'san', label: 'SAN Array', icon: 'HciIcon', category: 'server', hasPorts: true, defaultSize: { w: 100, h: 60 } },
    { type: 'tape', label: 'Tape Library', icon: 'TapeIcon', category: 'server', hasPorts: true, defaultSize: { w: 80, h: 80 } },

    // Power & Infra
    { type: 'ups_rack', label: 'ИБП (Rack)', icon: 'UpsIcon', category: 'server', hasPorts: true, defaultSize: { w: 100, h: 40 } },
    { type: 'ups_tower', label: 'ИБП (Tower)', icon: 'UpsIcon', category: 'server', hasPorts: true, defaultSize: { w: 50, h: 60 } },
    { type: 'pdu', label: 'PDU (Block)', icon: 'PduIcon', category: 'server', hasPorts: true, defaultSize: { w: 20, h: 100 } },
    { type: 'generator', label: 'Генератор', icon: 'GeneratorIcon', category: 'server', hasPorts: true, defaultSize: { w: 100, h: 100 } },
    { type: 'cooling', label: 'Кондиционер', icon: 'CoolingIcon', category: 'server', hasPorts: false, defaultSize: { w: 80, h: 60 } },
];

export const CATEGORY_NAMES: Record<string, string> = {
    plan: 'План помещения',
    network: 'Сетевое оборудование',
    device: 'Устройства',
    server: 'Серверная',
};

export const PORT_COLORS = {
    free: '#10B981',
    occupied: '#EF4444',
    selected: '#3B82F6'
};
