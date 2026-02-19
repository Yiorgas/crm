
import * as React from 'react';
import {
  Home, ClipboardList, Monitor, Box, BarChart3, Users, Settings, User, HelpCircle,
  BookOpen, UserCircle, Cog, Bell, LogOut, FolderOpen, CheckCircle, AlertTriangle,
  ChevronDown, ChevronUp, ChevronsUpDown, Plus, Search, MoreVertical, Calendar,
  UploadCloud, UserPlus, Filter, X, Paperclip, Copy, FileText, Image as ImageIcon,
  Edit3, Trash2, Eye, Archive, Reply, Code, Database, Table, Clock, Flame, Check,
  Share2, Wrench, Server, Menu, MapPin, Phone, Mail, Sparkles, Printer, Wifi,
  Laptop, Tv, Smartphone, ShieldCheck, Cpu, Globe, Square, Video, MousePointer2,
  Lock, Key, Zap, Fingerprint, Cloud, Battery, Power, ArrowLeftRight, List,
  Snowflake, Fan, Radio, BellRing, UserCheck, HardDrive, Anchor, Wind, AppWindow,
  Activity, MonitorPlay, Router, Network, Shield, Tablet, Mic, Cable, ServerCog,
  Columns, Lightbulb, Speaker, Warehouse, Tag, PenTool, Projector, Scan,
  Printer as PrinterCheck, BatteryCharging, CreditCard, ScanBarcode, MonitorSpeaker,
  Landmark, RadioTower, Plug, PlugZap, Sprout, Ban, Utensils, GripHorizontal,
  Armchair, Sofa, Library, ChevronsUp, Move, Maximize, DoorOpen, DoorClosed,
  AlignJustify, Layers, Type, Camera, Headphones, Cast, Scale, ShieldAlert,
  Disc, Mic2, Webcam, Download, FileDown, Info, ChevronRight, RefreshCw
} from 'lucide-react';

export type IconName =
  | 'HomeIcon' | 'RequestsIcon' | 'EquipmentIcon' | 'ConsumablesIcon' | 'ReportsIcon'
  | 'InitiatorsIcon' | 'SettingsIcon' | 'ProfileIcon' | 'HelpIcon' | 'DocumentationIcon'
  | 'UserCircleIcon' | 'CogIcon' | 'BellIcon' | 'LogoutIcon' | 'FolderOpenIcon'
  | 'ClipboardListIcon' | 'CheckCircleIcon' | 'ExclamationTriangleIcon' | 'ChevronDownIcon'
  | 'ChevronUpIcon' | 'ChevronUpDownIcon' | 'PlusIcon' | 'SearchIcon' | 'EllipsisVerticalIcon'
  | 'CalendarIcon' | 'UploadCloudIcon' | 'UserPlusIcon' | 'FilterIcon' | 'XMarkIcon' | 'ArrowDownTrayIcon'
  | 'DocumentArrowDownIcon' | 'InformationCircleIcon'
  | 'PaperclipIcon' | 'DocumentDuplicateIcon' | 'CalendarDaysIcon' | 'ChartBarIcon'
  | 'PhotoIcon' | 'PencilIcon' | 'TrashIcon' | 'BookOpenIcon' | 'EyeIcon' | 'ArchiveBoxIcon'
  | 'ArrowUturnLeftIcon' | 'CodeBracketIcon' | 'DatabaseIcon' | 'TableCellsIcon'
  | 'ClockIcon' | 'FireIcon' | 'CheckIcon' | 'ShareIcon' | 'WrenchScrewdriverIcon'
  | 'ServerStackIcon' | 'Bars3Icon' | 'MapPinIcon' | 'PhoneIcon' | 'EnvelopeIcon'
  | 'SparklesIcon' | 'PrinterIcon' | 'WifiIcon' | 'ComputerDesktopIcon' | 'LaptopIcon'
  | 'TvIcon' | 'DevicePhoneMobileIcon' | 'ShieldCheckIcon' | 'CpuChipIcon' | 'GlobeAltIcon'
  | 'StopIcon' | 'VideoCameraIcon' | 'CursorArrowRaysIcon' | 'LockClosedIcon' | 'KeyIcon'
  | 'BoltIcon' | 'FingerPrintIcon' | 'CloudIcon' | 'Battery100Icon' | 'PowerIcon'
  | 'ArrowsRightLeftIcon' | 'QueueListIcon' | 'SnowflakeIcon' | 'FanIcon' | 'SignalIcon'
  | 'FireExtinguisherIcon' | 'BellAlertIcon' | 'IdentificationIcon' | 'CctvIcon'
  | 'ServerRackIcon' | 'GroundingIcon' | 'AirFilterIcon' | 'PlcIcon' | 'DcsIcon'
  | 'HmiIcon' | 'WorkstationIcon' | 'VisionIcon' | 'IotGatewayIcon' | 'IndustrialSensorIcon'
  | 'RuggedSwitchIcon' | 'RobotArmIcon' | 'AgvIcon' | 'AutoIdIcon'
  // Network Icons
  | 'CoreRouterIcon' | 'L3SwitchIcon' | 'L2SwitchIcon' | 'LoadBalancerIcon' | 'WlanControllerIcon'
  | 'VoipGatewayIcon' | 'PatchPanelIcon' | 'FiberIcon' | 'DectIcon' | 'CableTrayIcon'
  // Server Icons
  | 'BladeChassisIcon' | 'HciIcon' | 'SanSwitchIcon' | 'AllFlashIcon' | 'TapeIcon'
  | 'ObjectStorageIcon' | 'HpcIcon'
  // Furniture & Warehouse Icons
  | 'DeskIcon' | 'ErgoDeskIcon' | 'CabinetIcon' | 'WarehouseIcon' | 'ShelfIcon'
  | 'ShredderIcon' | 'CoffeeIcon' | 'TagIcon' | 'TurnstileIcon' | 'ToolsIcon' | 'WhiteboardIcon'
  // Smart Home Icons
  | 'LightBulbIcon' | 'MotionIcon' | 'SpeakerIcon' | 'SignageIcon' | 'AirSensorIcon'
  | 'SmartMeterIcon' | 'EvStationIcon' | 'ElevatorIcon'
  // Expansion - Building
  | 'WallIcon' | 'DoorIcon' | 'DoorOpenIcon' | 'WindowIcon' | 'StairsIcon' | 'ColumnIcon'
  | 'ChairIcon' | 'SofaIcon' | 'PlantIcon' | 'ToiletIcon' | 'KitchenIcon'
  // Expansion - Devices
  | 'TabletIcon' | 'ScannerIcon' | 'ProjectorIcon' | 'MicIcon' | 'HeadphonesIcon'
  | 'CameraIcon' | 'WebcamIcon' | 'PosTerminalIcon' | 'BarcodeScannerIcon' | 'KioskIcon' | 'AtmIcon'
  // Expansion - Network
  | 'RouterIcon' | 'SwitchIcon' | 'FirewallIcon' | 'AccessPointIcon' | 'AntennaIcon'
  | 'SocketIcon' | 'SocketPowerIcon' | 'VpnIcon' | 'LoadBalancerIcon'
  // Expansion - Server
  | 'NasIcon' | 'UpsIcon' | 'PduIcon' | 'GeneratorIcon' | 'CoolingIcon'
  // Documentation Icons
  | 'LayersIcon' | 'ArrowPathIcon' | 'ChevronRightIcon';

interface IconProps {
  name: IconName;
  className?: string;
  style?: React.CSSProperties;
}

// Map existing names to Lucide Components
const IconMap: Record<IconName, React.FC<any>> = {
  HomeIcon: Home,
  RequestsIcon: ClipboardList,
  EquipmentIcon: Monitor,
  ConsumablesIcon: Box,
  ReportsIcon: BarChart3,
  InitiatorsIcon: Users,
  SettingsIcon: Settings,
  ProfileIcon: User,
  HelpIcon: HelpCircle,
  DocumentationIcon: BookOpen,
  UserCircleIcon: UserCircle,
  CogIcon: Cog,
  BellIcon: Bell,
  LogoutIcon: LogOut,
  FolderOpenIcon: FolderOpen,
  ClipboardListIcon: ClipboardList,
  CheckCircleIcon: CheckCircle,
  ExclamationTriangleIcon: AlertTriangle,
  ChevronDownIcon: ChevronDown,
  ChevronUpIcon: ChevronUp,
  ChevronUpDownIcon: ChevronsUpDown,
  PlusIcon: Plus,
  SearchIcon: Search,
  EllipsisVerticalIcon: MoreVertical,
  CalendarIcon: Calendar,
  UploadCloudIcon: UploadCloud,
  UserPlusIcon: UserPlus,
  FilterIcon: Filter,
  XMarkIcon: X,
  ArrowDownTrayIcon: Download,
  PaperclipIcon: Paperclip,
  DocumentArrowDownIcon: FileDown,
  InformationCircleIcon: Info,
  DocumentDuplicateIcon: Copy,
  CalendarDaysIcon: Calendar,
  ChartBarIcon: BarChart3,
  PhotoIcon: ImageIcon,
  PencilIcon: Edit3,
  TrashIcon: Trash2,
  BookOpenIcon: BookOpen,
  EyeIcon: Eye,
  ArchiveBoxIcon: Archive,
  ArrowUturnLeftIcon: Reply,
  CodeBracketIcon: Code,
  DatabaseIcon: Database,
  TableCellsIcon: Table,
  ClockIcon: Clock,
  FireIcon: Flame,
  CheckIcon: Check,
  ShareIcon: Share2,
  WrenchScrewdriverIcon: Wrench,
  ServerStackIcon: Server,
  Bars3Icon: Menu,
  MapPinIcon: MapPin,
  PhoneIcon: Phone,
  EnvelopeIcon: Mail,
  SparklesIcon: Sparkles,
  PrinterIcon: Printer,
  WifiIcon: Wifi,
  ComputerDesktopIcon: Monitor,
  LaptopIcon: Laptop,
  TvIcon: Tv,
  DevicePhoneMobileIcon: Smartphone,
  ShieldCheckIcon: ShieldCheck,
  CpuChipIcon: Cpu,
  GlobeAltIcon: Globe,
  StopIcon: Square,
  VideoCameraIcon: Video,
  CursorArrowRaysIcon: MousePointer2,
  LockClosedIcon: Lock,
  KeyIcon: Key,
  BoltIcon: Zap,
  FingerPrintIcon: Fingerprint,
  CloudIcon: Cloud,
  Battery100Icon: Battery,
  PowerIcon: Power,
  ArrowsRightLeftIcon: ArrowLeftRight,
  QueueListIcon: List,
  SnowflakeIcon: Snowflake,
  FanIcon: Fan,
  SignalIcon: Radio,
  FireExtinguisherIcon: BellRing,
  BellAlertIcon: BellRing,
  IdentificationIcon: UserCheck,
  CctvIcon: Video,
  ServerRackIcon: Server,
  GroundingIcon: Anchor,
  AirFilterIcon: Wind,
  PlcIcon: Cpu,
  DcsIcon: AppWindow,
  HmiIcon: MonitorPlay,
  WorkstationIcon: Monitor,
  VisionIcon: Eye,
  IotGatewayIcon: Router,
  IndustrialSensorIcon: Activity,
  RuggedSwitchIcon: Network,
  RobotArmIcon: PenTool,
  AgvIcon: TruckIconProxy,
  AutoIdIcon: Tag,

  // Network Specific
  CoreRouterIcon: Router,
  L3SwitchIcon: ServerCog,
  L2SwitchIcon: Network,
  LoadBalancerIcon: Scale,
  WlanControllerIcon: Wifi,
  VoipGatewayIcon: Phone,
  PatchPanelIcon: GripHorizontal,
  FiberIcon: Cable,
  DectIcon: Phone,
  CableTrayIcon: List,

  // Server Specific
  BladeChassisIcon: Server,
  HciIcon: Database,
  SanSwitchIcon: Network,
  AllFlashIcon: Zap,
  TapeIcon: DiscIconProxy,
  ObjectStorageIcon: Cloud,
  HpcIcon: Cpu,

  // Furniture
  DeskIcon: RectangleHorizontalProxy,
  ErgoDeskIcon: RectangleHorizontalProxy,
  CabinetIcon: Archive,
  WarehouseIcon: Warehouse,
  ShelfIcon: AlignJustifyProxy,
  ShredderIcon: FileText,
  CoffeeIcon: CoffeeProxy,
  TagIcon: Tag,
  TurnstileIcon: DoorOpenProxy,
  ToolsIcon: Wrench,
  WhiteboardIcon: Square,

  // Smart Home
  LightBulbIcon: Lightbulb,
  MotionIcon: Activity,
  SpeakerIcon: Speaker,
  SignageIcon: Monitor,
  AirSensorIcon: Wind,
  SmartMeterIcon: Activity,
  EvStationIcon: Zap,
  ElevatorIcon: ChevronsUp,

  // --- NEW MAPPINGS ---
  WallIcon: Square,
  DoorIcon: DoorClosed,
  DoorOpenIcon: DoorOpen,
  WindowIcon: AppWindow,
  StairsIcon: List,
  ColumnIcon: Columns,
  ChairIcon: Armchair,
  SofaIcon: Sofa,
  PlantIcon: Sprout,
  ToiletIcon: Ban, // Metaphorical/Abstract
  KitchenIcon: Utensils,

  TabletIcon: Tablet,
  ScannerIcon: Scan,
  ProjectorIcon: Projector,
  MicIcon: Mic,
  HeadphonesIcon: Headphones,
  CameraIcon: Camera,
  WebcamIcon: Webcam,
  PosTerminalIcon: CreditCard,
  BarcodeScannerIcon: ScanBarcode,
  KioskIcon: MonitorSpeaker,
  AtmIcon: Landmark,

  RouterIcon: Router,
  SwitchIcon: Network,
  FirewallIcon: ShieldCheck,
  AccessPointIcon: Radio,
  AntennaIcon: RadioTower,
  SocketIcon: Plug,
  SocketPowerIcon: PlugZap,
  VpnIcon: Shield,

  NasIcon: HardDrive,
  UpsIcon: BatteryCharging,
  PduIcon: Power,
  GeneratorIcon: Zap,
  CoolingIcon: Snowflake,

  // Documentation
  LayersIcon: Layers,
  ArrowPathIcon: RefreshCw,
  ChevronRightIcon: ChevronRight,
};

// Proxies for missing specific Lucide icons to valid Lucide alternatives
// This ensures we always render *something* valid.
function TruckIconProxy(props: any) { return <Box {...props} />; }
function DiscIconProxy(props: any) { return <div className="rounded-full border-2 border-current w-5 h-5 flex items-center justify-center"><div className="w-1 h-1 bg-current rounded-full" /></div>; }
function RectangleHorizontalProxy(props: any) { return <div className="border-2 border-current w-6 h-4 rounded-sm" />; }
function AlignJustifyProxy(props: any) { return <List {...props} />; }
function CoffeeProxy(props: any) { return <span className="text-lg">☕</span>; } // Emoji fallback for fun
function DoorOpenProxy(props: any) { return <div className="flex"><div className="w-1 h-6 bg-current" /><div className="w-4 h-6 border-2 border-current ml-1" /></div>; }
function ArrowUpProxy(props: any) { return <ChevronUp {...props} />; }


const DynamicIcon: React.FC<IconProps> = ({ name, className, style }) => {
  const IconComponent = IconMap[name];
  if (!IconComponent) {
    // Fallback for unknown icons
    return <HelpCircle className={className} style={style} />;
  }
  return <IconComponent className={className} style={style} />;
};

export default DynamicIcon;
