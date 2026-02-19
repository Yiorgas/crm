
import { IconName } from '../components/icons';
import * as React from 'react';

export interface NavItemType {
    name: string;
    path: string;
    icon: IconName;
}

export interface StatItem {
    id: string;
    title: string;
    count: number;
    icon: IconName;
    color: string;
}

export interface ChartDataItem {
    name: string;
    value: number;
}

// --- Constants ---
export const FILTER_ALL = 'Все';

// --- Enums for string constants ---
export enum RequestStatus {
    Open = 'Открыта',
    InProgress = 'В работе',
    Closed = 'Закрыта',
    Archived = 'Архив',
}

export enum RequestPriority {
    High = 'Высокий',
    Medium = 'Средний',
    Low = 'Низкий',
}

export enum EquipmentItemStatus {
    Issued = 'Выдано',
    InStock = 'На складе',
    InUse = 'В использовании',
    InRepair = 'В ремонте',
    Archived = 'Архив',
}

export enum ConsumableStatus {
    InStock = 'В наличии',
    LowStock = 'Мало',
    OutOfStock = 'Отсутствует',
    Archived = 'Архивирован',
}

export enum SpecialistRole {
    Specialist = 'Специалист',
    Administrator = 'Администратор',
    Manager = 'Руководитель',
    Guest = 'Гость',
}

export enum SpecialistStatus {
    Active = 'Активен',
    Blocked = 'Заблокирован',
}

export enum InstructionStatus {
    Active = 'Активна',
    Archived = 'Архивирована',
}

export enum MaintenanceStatus {
    Scheduled = 'Запланировано',
    InProgress = 'В работе',
    Completed = 'Выполнено',
    Overdue = 'Просрочено',
    Archived = 'Архивировано',
}

export enum RecurrenceType {
    None = 'Нет',
    Daily = 'Ежедневно',
    Weekly = 'Еженедельно',
    Monthly = 'Ежемесячно',
    Yearly = 'Ежегодно',
}

// --- Network Map Types ---

export enum NetworkNodeType {
    // Workplaces
    PC = 'PC',
    Laptop = 'Laptop',
    Monitor = 'Monitor',
    ThinClient = 'ThinClient',
    Peripheral = 'Peripheral',
    Printer = 'Printer',
    MFP = 'MFP',
    LabelPrinter = 'LabelPrinter',
    Phone = 'Phone',
    Mobile = 'Mobile',
    TSD = 'TSD',
    Webcam = 'Webcam',

    // Network Equipment (Expanded)
    Switch = 'Switch', // Generic Switch
    Router = 'Router', // Generic Router
    Firewall = 'Firewall',
    Wifi = 'Wifi',
    CoreRouter = 'CoreRouter',
    L3Switch = 'L3Switch',
    L2Switch = 'L2Switch',
    LoadBalancer = 'LoadBalancer',
    WLANController = 'WLANController',
    WifiAccessPoint = 'WifiAccessPoint', // More specific
    VoIPGateway = 'VoIPGateway',
    PatchPanel = 'PatchPanel',
    FiberTermination = 'FiberTermination', // Optical Lines/ODF
    DECT = 'DECT', // Phone system
    CableTray = 'CableTray', // Structural

    // Server Equipment (Expanded)
    Server = 'Server', // Generic
    PrintServer = 'PrintServer',
    Storage = 'Storage', // Generic Storage
    BladeServer = 'BladeServer', // Chassis/Blade
    HCI = 'HCI', // Hyper-Converged
    SANSwitch = 'SANSwitch',
    AllFlash = 'AllFlash',
    TapeBackup = 'TapeBackup',
    ObjectStorage = 'ObjectStorage',
    HPC = 'HPC', // Cluster
    StorageMgmt = 'StorageMgmt',
    DevServer = 'DevServer',

    // Security
    NGFW = 'NGFW',
    IDS_IPS = 'IDS_IPS',
    WAF = 'WAF',
    OT_Firewall = 'OT_Firewall',
    Crypto = 'Crypto',

    // Infrastructure
    UPS = 'UPS',
    Generator = 'Generator',
    ATS = 'ATS',
    PDU = 'PDU',
    AirConditioner = 'AirConditioner',
    Ventilation = 'Ventilation',
    Sensor = 'Sensor',
    FireSuppression = 'FireSuppression',
    FireAlarm = 'FireAlarm',
    ACS = 'ACS',
    CCTV = 'CCTV',
    Rack = 'Rack',
    Grounding = 'Grounding',
    AirFilter = 'AirFilter',
    Key = 'Key',
    Socket = 'Socket',
    Other = 'Other',

    // Production (Industrial)
    PLC = 'PLC',
    DCS = 'DCS',
    HMI = 'HMI',
    OperatorWorkstation = 'OperatorWorkstation',
    MachineVision = 'MachineVision',
    IoTGateway = 'IoTGateway',
    IndustrialSensor = 'IndustrialSensor',
    IndustrialSwitch = 'IndustrialSwitch',
    Robot = 'Robot',
    AGV = 'AGV',
    AutoID = 'AutoID',

    // Furniture & Warehouse
    OfficeDesk = 'OfficeDesk',
    ErgoWorkstation = 'ErgoWorkstation',
    Cabinet = 'Cabinet',
    WarehouseRoom = 'WarehouseRoom',
    StorageRack = 'StorageRack',
    Shredder = 'Shredder',
    KitchenEquip = 'KitchenEquip',
    InventoryTag = 'InventoryTag',
    TimeTracking = 'TimeTracking',
    MaintenanceTools = 'MaintenanceTools',
    MeetingEquip = 'MeetingEquip',

    // Smart Home
    LightingController = 'LightingController',
    MotionSensor = 'MotionSensor',
    PASystem = 'PASystem',
    DigitalSignage = 'DigitalSignage',
    AirQualitySensor = 'AirQualitySensor',
    SmartMeter = 'SmartMeter',
    EVCharging = 'EVCharging',
    ElevatorController = 'ElevatorController'
}

export interface NetworkNode {
    id: string;
    type: NetworkNodeType;
    x: number;
    y: number;
    label: string;
    width: number;
    height: number;
    color: string;
    ip?: string;
    portCount?: number; // Number of ports available
    equipment_id?: string; // Link to real equipment asset
}

export interface NetworkLink {
    id: string;
    fromNodeId: string;
    toNodeId: string;
    fromPort?: number; // Specific port index on source
    toPort?: number;   // Specific port index on target
    color: string;
    type: 'copper' | 'fiber' | 'poe';
}

export interface NetworkWall {
    id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
    width: number;
}

// --- Base Data Structures (as in DB) ---

export interface RawRequestItem {
    id: string;
    request_number: string;
    request_theme: string;
    request_description?: string;
    initiator_id: string;
    specialist_id: string;
    category_id: string;
    priority_id: string;
    status_id: string;
    request_created_at: string;
    request_closed_at?: string;
}

export interface RawEquipmentItem {
    id: string;
    equipment_name: string;
    equipment_inv_number: string;
    equipment_serial_number: string;
    type_id: string;
    status_id: string;
    location_id: string;
    responsible_id: string | null;
    equipment_added_at: string;
    created_by_id: string; // New field to track who added the asset
}

export interface RawInstructionItem {
    id: string;
    instruction_title: string;
    instruction_content: string;
    author_id: string;
    category_id: string;
    status_id: string;
    instruction_version: string;
    instruction_created_at: string;
    instruction_updated_at: string;
}

export interface RawMaintenanceTask {
    id: string;
    title: string;
    description?: string;
    equipment_id: string;
    specialist_id: string; // Technician responsible
    category_id: string; // Added category link
    scheduled_date: string; // Start date
    completion_date?: string;
    status: MaintenanceStatus;
    // Recurrence fields
    recurrence_type?: RecurrenceType;
    recurrence_interval?: number; // e.g. every 2 weeks
    recurrence_end_date?: string; // Optional end date for recurrence
    original_task_id?: string; // Link to master task if this is an exception
}

export interface InstructionScreenshot {
    id: string;
    instruction_id: string;
    screenshot_url: string;
    screenshot_order: number;
}

export interface DirectoryItem {
    id: string;
    name: string;
    color: string;
}

export interface Specialist {
    id: string;
    specialist_name: string;
    specialist_email: string;
    specialist_login: string;
    specialist_phone?: string;
    specialist_role: SpecialistRole;
    specialist_status: SpecialistStatus;
    specialist_status_color: string;
    specialist_last_login_at: string;
    specialist_avatar_url?: string;
    specialist_position?: string; // matched with DB
    specialist_password_hash?: string;
}

export type SpecialistItem = Specialist;

export interface Initiator {
    id: string;
    initiator_name: string;
    initiator_email: string;
    initiator_phone?: string;
    initiator_department?: string;
    initiator_position?: string;
    initiator_city?: string;
    initiator_location?: string;
    is_archived: boolean;
}

export type InitiatorItem = Initiator;

// --- Populated/Detailed Data Structures ---

export interface UsedConsumable {
    consumable_id: string;
    consumable_name: string;
    quantity_used: number;
    unit: string;
}

export interface RequestAttachment {
    id: string;
    request_id: string;
    attachment_url: string;
    attachment_filename: string;
    attachment_uploaded_at: string;
}

export interface DetailedRequestItem extends RawRequestItem {
    initiator_name: string;
    specialist_name: string;
    category_name: string;
    priority_name: RequestPriority;
    status_name: RequestStatus;
    priority_color: string;
    status_color: string;
    category_color: string;
    used_consumables?: UsedConsumable[];
    attachments?: RequestAttachment[];
}

// Form specific interface for Request (Dates as Date objects)
export interface FormRequestItem extends Omit<DetailedRequestItem, 'request_created_at' | 'request_closed_at'> {
    request_created_at: Date | null;
    request_closed_at: Date | null;
}

export interface EquipmentItem extends RawEquipmentItem {
    responsible_person_name: string;
    type_name: string;
    status_name: EquipmentItemStatus;
    location_name: string;
    status_color: string;
    type_color: string;
    location_color: string;
    created_by_name: string; // Populated name of creator
}

// Form specific interface for Equipment (Dates as Date objects)
export interface FormEquipmentItem extends Omit<EquipmentItem, 'equipment_added_at'> {
    equipment_added_at: Date | null;
}

export interface ConsumableItem {
    id: string;
    consumable_name: string;
    type_id: string;
    type_name: string;
    consumable_quantity: number;
    consumable_unit: string;
    consumable_min_stock: number;
    consumable_status: ConsumableStatus;
    consumable_status_color: string;
    location_id: string;
    location_name: string;
    consumable_last_update_at: string;
    type_color: string;
    location_color: string;
}

export interface InstructionItem extends RawInstructionItem {
    author_name: string;
    category_name: string;
    status_name: InstructionStatus;
    status_color: string;
    category_color: string;
    screenshots: InstructionScreenshot[];
}

export interface MaintenanceTaskItem extends RawMaintenanceTask {
    equipment_name: string;
    equipment_inv_number: string;
    specialist_name: string;
    status_color: string;
    category_name: string;
    category_color: string;
}

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    is_read: boolean;
    created_at: string;
    link?: string;
}


// --- Component-specific & Misc Types ---

export interface Column<T> {
    key: keyof T | string;
    header: string;
    render: (item: T) => React.ReactNode;
    className?: string;
    headerClassName?: string;
    sortKey?: keyof T | string;
}

export interface SettingsTab {
    id: string;
    label: string;
}

export interface ProfileTab {
    id: string;
    label: string;
}

export interface UserProfileData {
    avatarUrl: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    position: string;
    systemRole: string;
    login: string;
    registrationDate: string;
}

export interface HistoryLogItem {
    id: string;
    target_id: string;
    target_type: 'equipment' | 'consumable';
    specialist_id: string;
    specialist_name: string;
    action: string;
    details: string;
    timestamp: string;
    linked_entity_id?: string;
    linked_entity_type?: 'request' | 'equipment';
}

export interface RequestConsumable {
    id: string;
    request_id: string;
    consumable_id: string;
    quantity_used: number;
}

// --- Reports ---
export type ReportSource = 'requests' | 'equipment' | 'consumables';

export interface ReportField {
    key: string;
    label: string;
}

export interface ReportConfig {
    source: ReportSource;
    fields: string[];
    filters: {
        [key: string]: any;
        creationDateFrom?: Date | null;
        creationDateTo?: Date | null;
        closingDateFrom?: Date | null;
        closingDateTo?: Date | null;
    };
}
// --- Analytics ---
export interface KpiData {
    avgResolutionTime: string;
    peakHour: string;
    firstContactResolution: number;
    topPerformer: string;
}

// --- API ---
export interface PaginatedResponse<T> {
    data: T[];
    totalCount: number;
}

// --- Settings Interfaces ---
export interface LdapConfig {
    ldapUrl: string;
    baseDn: string;
    bindDn: string;
    ldapPassword?: string; // Optional when reading back to UI for security
    syncSchedule: string;
    ldapTimeout: string;
    useSsl: boolean;
    enableAdIntegration: boolean;
    ouPaths: Array<{ path: string; label: string }>;
}

export interface SmtpConfig {
    enableSmtp: boolean;
    smtpServer: string;
    smtpPort: string;
    smtpUser: string;
    smtpPassword?: string;
    smtpFrom: string;
    smtpEncryption: string;
}

export interface NotificationEventsConfig {
    email: {
        newRequest: boolean;
        statusChange: boolean;
        responsibleAssigned: boolean;
        commentAdded: boolean;
        requestClosed: boolean;
    };
    system: {
        newRequest: boolean;
        statusChange: boolean;
        responsibleAssigned: boolean;
        commentAdded: boolean;
        requestClosed: boolean;
    };
}

export interface SystemSettingsData {
    ldap: LdapConfig;
    smtp: SmtpConfig;
    notifications: NotificationEventsConfig;
    guestVisibility?: Record<string, boolean>;
    branding?: {
        companyName: string;
        companyLogo: string | null;
    };
}
