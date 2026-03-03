-- =============================================
-- Network Map Library: Categories & Elements
-- =============================================

-- Categories table
CREATE TABLE IF NOT EXISTS network_map_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(50) NOT NULL UNIQUE,
    icon VARCHAR(50) DEFAULT 'FolderIcon',
    is_system BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Elements (library items) table
CREATE TABLE IF NOT EXISTS network_map_elements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES network_map_categories(id) ON DELETE CASCADE,
    type_key VARCHAR(100) NOT NULL UNIQUE,
    label VARCHAR(100) NOT NULL,
    icon VARCHAR(100),
    custom_icon_url VARCHAR(500),
    has_ports BOOLEAN DEFAULT false,
    default_width INTEGER DEFAULT 60,
    default_height INTEGER DEFAULT 60,
    is_system BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- Seed: Default Categories
-- =============================================
INSERT INTO network_map_categories (name, slug, icon, is_system, sort_order) VALUES
    ('План помещения', 'plan', 'MapPinIcon', true, 0),
    ('Сетевое оборудование', 'network', 'GlobeAltIcon', false, 1),
    ('Устройства', 'device', 'ComputerDesktopIcon', false, 2),
    ('Серверная', 'server', 'ServerStackIcon', false, 3)
ON CONFLICT (slug) DO NOTHING;

-- =============================================
-- Seed: Plan Elements (20 system items)
-- =============================================
INSERT INTO network_map_elements (category_id, type_key, label, icon, has_ports, default_width, default_height, is_system, sort_order)
SELECT c.id, v.type_key, v.label, v.icon, v.has_ports, v.default_width, v.default_height, true, v.sort_order
FROM network_map_categories c,
(VALUES
    ('wall',              'Стена',            'WallIcon',          false, 100, 10,  1),
    ('window',            'Окно',             'WindowIcon',        false, 80,  10,  2),
    ('door',              'Дверь',            'DoorIcon',          false, 60,  10,  3),
    ('double_door',       'Двойная дверь',    'DoubleDoorIcon',    false, 90,  10,  4),
    ('stairs',            'Лестница',         'StairsIcon',        false, 80,  80,  5),
    ('elevator',          'Лифт',             'ElevatorIcon',      false, 80,  80,  6),
    ('column',            'Колонна',          'ColumnIcon',        false, 30,  30,  7),
    ('desk',              'Рабочий стол',     'DeskIcon',          false, 80,  50,  8),
    ('chair',             'Кресло',           'ChairIcon',         false, 40,  40,  9),
    ('cabinet',           'Шкаф',             'CabinetIcon',       false, 60,  30,  10),
    ('table_round',       'Стол круглый',     'TableRoundIcon',    false, 60,  60,  11),
    ('sofa',              'Диван',            'SofaIcon',          false, 80,  40,  12),
    ('kitchen',           'Кухня/Кофе',       'CoffeeIcon',        false, 60,  60,  13),
    ('wc',                'Санузел',           'ToiletIcon',        false, 60,  60,  14),
    ('reception',         'Ресепшн',          'ReceptionIcon',     false, 100, 40,  15),
    ('meeting_room',      'Переговорная',     'MeetingRoomIcon',   false, 100, 80,  16),
    ('fire_exit',         'Пожарный выход',   'FireExitIcon',      false, 40,  40,  17),
    ('fire_extinguisher', 'Огнетушитель',     'FireExtIcon',       false, 30,  30,  18),
    ('air_conditioner',   'Кондиционер',      'CoolingIcon',       false, 80,  60,  19),
    ('plant',             'Растение',         'PlantIcon',         false, 30,  40,  20)
) AS v(type_key, label, icon, has_ports, default_width, default_height, sort_order)
WHERE c.slug = 'plan'
ON CONFLICT (type_key) DO NOTHING;

-- =============================================
-- Seed: Network Equipment Elements
-- =============================================
INSERT INTO network_map_elements (category_id, type_key, label, icon, has_ports, default_width, default_height, is_system, sort_order)
SELECT c.id, v.type_key, v.label, v.icon, v.has_ports, v.default_width, v.default_height, false, v.sort_order
FROM network_map_categories c,
(VALUES
    ('router',        'Маршрутизатор',    'RouterIcon',       true, 80,  50,  1),
    ('switch_l2',     'Switch L2',        'SwitchIcon',       true, 100, 40,  2),
    ('switch_l3',     'Switch L3',        'L3SwitchIcon',     true, 100, 50,  3),
    ('firewall',      'Firewall',         'ShieldCheckIcon',  true, 80,  50,  4),
    ('access_point',  'Wi-Fi точка',      'WifiIcon',         true, 40,  40,  5),
    ('patch_24',      'Patch Panel',      'PatchPanelIcon',   true, 100, 20,  6),
    ('socket_rj45',   'Розетка RJ45',     'SocketIcon',       true, 30,  30,  7),
    ('ip_phone',      'IP Телефон',       'PhoneIcon',        true, 40,  40,  8),
    ('ip_camera',     'IP Камера',        'VideoCameraIcon',  true, 40,  40,  9),
    ('access_ctrl',   'СКУД Контроллер',  'LockClosedIcon',  true, 40,  50,  10),
    ('turnstile',     'Турникет',         'TurnstileIcon',    true, 60,  60,  11),
    ('modem',         'Модем',            'ModemIcon',        true, 60,  30,  12)
) AS v(type_key, label, icon, has_ports, default_width, default_height, sort_order)
WHERE c.slug = 'network'
ON CONFLICT (type_key) DO NOTHING;

-- =============================================
-- Seed: Device Elements
-- =============================================
INSERT INTO network_map_elements (category_id, type_key, label, icon, has_ports, default_width, default_height, is_system, sort_order)
SELECT c.id, v.type_key, v.label, v.icon, v.has_ports, v.default_width, v.default_height, false, v.sort_order
FROM network_map_categories c,
(VALUES
    ('pc',            'Компьютер',        'ComputerDesktopIcon', true, 60,  60,  1),
    ('laptop',        'Ноутбук',          'LaptopIcon',          true, 50,  30,  2),
    ('monitor',       'Монитор',          'TvIcon',              true, 60,  50,  3),
    ('printer_lj',    'Принтер (Laser)',  'PrinterIcon',         true, 60,  60,  4),
    ('printer_ij',    'Принтер (Inkjet)', 'PrinterIcon',         true, 60,  60,  5),
    ('mfp',           'МФУ',              'PrinterIcon',         true, 70,  70,  6),
    ('scanner',       'Сканер',           'ScannerIcon',         true, 60,  40,  7),
    ('thin_client',   'Тонкий клиент',    'CpuChipIcon',         true, 30,  30,  8),
    ('webcam',        'Веб-камера',       'WebcamIcon',          true, 30,  30,  9),
    ('headset',       'Гарнитура',        'HeadphonesIcon',      true, 30,  30,  10),
    ('speaker',       'Колонки',          'SpeakerWaveIcon',     true, 30,  30,  11),
    ('projector',     'Проектор',         'ProjectorIcon',       true, 50,  30,  12),
    ('tv_panel',      'ТВ Панель',        'TvIcon',              true, 80,  50,  13)
) AS v(type_key, label, icon, has_ports, default_width, default_height, sort_order)
WHERE c.slug = 'device'
ON CONFLICT (type_key) DO NOTHING;

-- =============================================
-- Seed: Server Room Elements
-- =============================================
INSERT INTO network_map_elements (category_id, type_key, label, icon, has_ports, default_width, default_height, is_system, sort_order)
SELECT c.id, v.type_key, v.label, v.icon, v.has_ports, v.default_width, v.default_height, false, v.sort_order
FROM network_map_categories c,
(VALUES
    ('server_rack',    'Серверная стойка',  'ServerStackIcon',  true,  60,  120, 1),
    ('server_1u',      'Сервер 1U',        'ServerIcon',       true,  100, 30,  2),
    ('server_2u',      'Сервер 2U',        'ServerIcon',       true,  100, 40,  3),
    ('server_tower',   'Сервер (Tower)',    'ServerIcon',       true,  50,  80,  4),
    ('nas',            'NAS',              'CircleStackIcon',  true,  60,  60,  5),
    ('ups_rack',       'ИБП (Rack)',       'UpsIcon',          true,  100, 40,  6),
    ('ups_tower',      'ИБП (Tower)',      'UpsIcon',          true,  50,  60,  7),
    ('pdu',            'PDU',              'BoltIcon',         true,  20,  120, 8),
    ('cooling',        'Кондиционер',      'CoolingIcon',      false, 80,  60,  9)
) AS v(type_key, label, icon, has_ports, default_width, default_height, sort_order)
WHERE c.slug = 'server'
ON CONFLICT (type_key) DO NOTHING;
