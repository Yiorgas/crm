
import { 
    RawRequestItem, 
    RawEquipmentItem, 
    EquipmentItemStatus, 
    ConsumableItem, 
    ConsumableStatus, 
    Specialist, 
    SpecialistRole, 
    SpecialistStatus,
    RawInstructionItem,
    InstructionStatus,
    DirectoryItem,
    InstructionScreenshot,
    Initiator,
    HistoryLogItem,
    RequestConsumable,
    RequestAttachment,
    RawMaintenanceTask,
    MaintenanceStatus,
    RecurrenceType,
    NotificationItem,
    RequestStatus,
    RequestPriority
} from '../types';

// --- Directories (System Configuration) ---

export const mockRequestCategories: DirectoryItem[] = [
    { id: 'rcat_1', name: 'Оборудование', color: '#3B82F6' },
    { id: 'rcat_2', name: 'Программное обеспечение', color: '#8B5CF6' },
    { id: 'rcat_3', name: 'Сеть', color: '#10B981' },
    { id: 'rcat_4', name: 'Закупки', color: '#F59E0B' },
    { id: 'rcat_5', name: 'Расходники', color: '#6366F1' },
];

export const mockRequestStatuses: DirectoryItem[] = [
    { id: 'rstat_1', name: RequestStatus.Open, color: '#3B82F6' },
    { id: 'rstat_2', name: RequestStatus.InProgress, color: '#F59E0B' },
    { id: 'rstat_3', name: RequestStatus.Closed, color: '#10B981' },
    { id: 'rstat_4', name: RequestStatus.Archived, color: '#6B7280' },
];

export const mockRequestPriorities: DirectoryItem[] = [
    { id: 'prio_1', name: RequestPriority.Low, color: '#22C55E' },
    { id: 'prio_2', name: RequestPriority.Medium, color: '#F59E0B' },
    { id: 'prio_3', name: RequestPriority.High, color: '#EF4444' },
];

export const mockEquipmentTypes: DirectoryItem[] = [
    { id: 'eqt_1', name: 'Ноутбук', color: '#3B82F6' },
    { id: 'eqt_2', name: 'Монитор', color: '#10B981' },
    { id: 'eqt_3', name: 'Принтер', color: '#6366F1' },
    { id: 'eqt_4', name: 'МФУ', color: '#8B5CF6' },
    { id: 'eqt_5', name: 'Сервер', color: '#F59E0B' },
    { id: 'eqt_6', name: 'Планшет', color: '#EC4899' },
    { id: 'eqt_7', name: 'Периферия', color: '#94A3B8' },
];

export const mockEquipmentStatuses: DirectoryItem[] = [
    { id: 'eqs_1', name: EquipmentItemStatus.InStock, color: '#3B82F6' },
    { id: 'eqs_2', name: EquipmentItemStatus.Issued, color: '#10B981' },
    { id: 'eqs_3', name: EquipmentItemStatus.InUse, color: '#06B6D4' },
    { id: 'eqs_4', name: EquipmentItemStatus.InRepair, color: '#F59E0B' },
    { id: 'eqs_5', name: EquipmentItemStatus.Archived, color: '#6B7280' },
];

export const mockLocations: DirectoryItem[] = [
    { id: 'loc_1', name: 'Склад IT', color: '#3B82F6' },
    { id: 'loc_2', name: 'Серверная', color: '#EF4444' },
    { id: 'loc_3', name: 'Бухгалтерия', color: '#10B981' },
    { id: 'loc_4', name: 'Офис 101', color: '#F59E0B' },
    { id: 'loc_5', name: 'Офис 102', color: '#8B5CF6' },
    { id: 'loc_6', name: 'Ремонтная зона', color: '#D97706' },
];

export const mockConsumableTypes: DirectoryItem[] = [
    { id: 'ct_1', name: 'Картридж', color: '#1E293B' },
    { id: 'ct_2', name: 'Бумага', color: '#0EA5E9' },
    { id: 'ct_3', name: 'Канцелярия', color: '#F59E0B' },
    { id: 'ct_4', name: 'Кабели', color: '#6366F1' },
    { id: 'ct_5', name: 'Комплектующие', color: '#8B5CF6' },
];

export const mockConsumableStatuses: DirectoryItem[] = [
    { id: 'cs_1', name: ConsumableStatus.InStock, color: '#10B981' },
    { id: 'cs_2', name: ConsumableStatus.LowStock, color: '#F59E0B' },
    { id: 'cs_3', name: ConsumableStatus.OutOfStock, color: '#EF4444' },
    { id: 'cs_4', name: ConsumableStatus.Archived, color: '#6B7280' },
];

export const mockInstructionCategories: DirectoryItem[] = [
    { id: 'ic_1', name: 'Общие процедуры', color: '#3B82F6' },
    { id: 'ic_2', name: 'Оборудование', color: '#F59E0B' },
    { id: 'ic_3', name: 'Безопасность', color: '#EF4444' },
];

export const mockInstructionStatuses: DirectoryItem[] = [
    { id: 'is_1', name: InstructionStatus.Active, color: '#10B981' },
    { id: 'is_2', name: InstructionStatus.Archived, color: '#6B7280' },
];

export const mockMaintenanceCategories: DirectoryItem[] = [
    { id: 'mc_1', name: 'ТО (Техническое Обслуживание)', color: '#3B82F6' },
    { id: 'mc_2', name: 'Ремонт', color: '#EF4444' },
    { id: 'mc_3', name: 'Модернизация', color: '#F59E0B' },
    { id: 'mc_4', name: 'Инвентаризация', color: '#10B981' },
    { id: 'mc_5', name: 'Профилактика', color: '#8B5CF6' },
];

// --- Core Users (Required for Login) ---

export const mockSpecialists: Specialist[] = [
  { id: 'user_admin_1', specialist_name: 'Александр Администраторов', specialist_email: 'admin@example.com', specialist_login: 'Admin', specialist_phone: '+7 (901) 123-45-67', specialist_role: SpecialistRole.Administrator, specialist_status: SpecialistStatus.Active, specialist_status_color: '#10B981', specialist_last_login_at: '2025-05-20T10:00:00Z', specialist_avatar_url: 'https://picsum.photos/seed/admin1/100/100', specialist_password_hash: '1234' },
  { id: 'user_admin_2', specialist_name: 'Екатерина Сисадминова', specialist_email: 'admin2@example.com', specialist_login: 'Admin2', specialist_phone: '+7 (901) 234-56-78', specialist_role: SpecialistRole.Administrator, specialist_status: SpecialistStatus.Active, specialist_status_color: '#10B981', specialist_last_login_at: '2025-05-21T11:00:00Z', specialist_avatar_url: 'https://picsum.photos/seed/admin2/100/100', specialist_password_hash: '1234' },
  { id: 'user_guest_1', specialist_name: 'Антон Гостев', specialist_email: 'guest@example.com', specialist_login: 'Guest', specialist_phone: '+7 (902) 111-22-33', specialist_role: SpecialistRole.Guest, specialist_status: SpecialistStatus.Active, specialist_status_color: '#10B981', specialist_last_login_at: '2025-05-19T14:00:00Z', specialist_avatar_url: 'https://picsum.photos/seed/guest1/100/100', specialist_password_hash: '1111' },
  { id: 'user_spec_1', specialist_name: 'Иван Петров', specialist_email: 'spec@example.com', specialist_login: 'Spec', specialist_phone: '+7 (903) 111-11-11', specialist_role: SpecialistRole.Specialist, specialist_status: SpecialistStatus.Active, specialist_status_color: '#10B981', specialist_last_login_at: '2025-05-22T09:00:00Z', specialist_avatar_url: 'https://picsum.photos/seed/spec1/100/100', specialist_password_hash: '2222' },
  { id: 'user_spec_2', specialist_name: 'Мария Сидорова', specialist_email: 'spec2@example.com', specialist_login: 'Spec2', specialist_phone: '+7 (903) 222-22-22', specialist_role: SpecialistRole.Specialist, specialist_status: SpecialistStatus.Active, specialist_status_color: '#10B981', specialist_last_login_at: '2025-05-22T12:30:00Z', specialist_avatar_url: 'https://picsum.photos/seed/spec2/100/100', specialist_password_hash: '2222' },
  { id: 'user_dir_1', specialist_name: 'Петр Руководителев', specialist_email: 'dir@example.com', specialist_login: 'Dir', specialist_phone: '+7 (904) 111-11-11', specialist_role: SpecialistRole.Manager, specialist_status: SpecialistStatus.Active, specialist_status_color: '#10B981', specialist_last_login_at: '2025-05-20T18:00:00Z', specialist_avatar_url: 'https://picsum.photos/seed/dir1/100/100', specialist_password_hash: '4444' },
];

// --- 1. Initiators (20 items) ---

export const mockInitiators: Initiator[] = [
  { id: 'init_01', initiator_name: 'Смирнов Алексей', initiator_email: 'a.smirnov@company.com', initiator_phone: '+7 (777) 101-00-01', initiator_department: 'IT Отдел', initiator_position: 'Системный администратор', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_02', initiator_name: 'Иванова Мария', initiator_email: 'm.ivanova@company.com', initiator_phone: '+7 (777) 101-00-02', initiator_department: 'Бухгалтерия', initiator_position: 'Главный бухгалтер', initiator_city: 'Астана', is_archived: false },
  { id: 'init_03', initiator_name: 'Петров Сергей', initiator_email: 's.petrov@company.com', initiator_phone: '+7 (777) 101-00-03', initiator_department: 'Продажи', initiator_position: 'Менеджер', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_04', initiator_name: 'Ким Елена', initiator_email: 'e.kim@company.com', initiator_phone: '+7 (777) 101-00-04', initiator_department: 'HR', initiator_position: 'HR Директор', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_05', initiator_name: 'Ахметов Руслан', initiator_email: 'r.akhmetov@company.com', initiator_phone: '+7 (777) 101-00-05', initiator_department: 'Логистика', initiator_position: 'Начальник склада', initiator_city: 'Шымкент', is_archived: false },
  { id: 'init_06', initiator_name: 'Кузнецова Ольга', initiator_email: 'o.kuznetsova@company.com', initiator_phone: '+7 (777) 101-00-06', initiator_department: 'Маркетинг', initiator_position: 'Маркетолог', initiator_city: 'Астана', is_archived: false },
  { id: 'init_07', initiator_name: 'Васильев Дмитрий', initiator_email: 'd.vasilyev@company.com', initiator_phone: '+7 (777) 101-00-07', initiator_department: 'АХО', initiator_position: 'Завхоз', initiator_city: 'Караганда', is_archived: false },
  { id: 'init_08', initiator_name: 'Соколова Анна', initiator_email: 'a.sokolova@company.com', initiator_phone: '+7 (777) 101-00-08', initiator_department: 'Юристы', initiator_position: 'Юрист', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_09', initiator_name: 'Михайлов Игорь', initiator_email: 'i.mikhailov@company.com', initiator_phone: '+7 (777) 101-00-09', initiator_department: 'Производство', initiator_position: 'Инженер', initiator_city: 'Атырау', is_archived: false },
  { id: 'init_10', initiator_name: 'Новикова Татьяна', initiator_email: 't.novikova@company.com', initiator_phone: '+7 (777) 101-00-10', initiator_department: 'Бухгалтерия', initiator_position: 'Бухгалтер', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_11', initiator_name: 'Федоров Павел', initiator_email: 'p.fedorov@company.com', initiator_phone: '+7 (777) 101-00-11', initiator_department: 'IT Отдел', initiator_position: 'Разработчик', initiator_city: 'Астана', is_archived: false },
  { id: 'init_12', initiator_name: 'Морозова Светлана', initiator_email: 's.morozova@company.com', initiator_phone: '+7 (777) 101-00-12', initiator_department: 'Продажи', initiator_position: 'Менеджер', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_13', initiator_name: 'Волков Андрей', initiator_email: 'a.volkov@company.com', initiator_phone: '+7 (777) 101-00-13', initiator_department: 'СБ', initiator_position: 'Охранник', initiator_city: 'Шымкент', is_archived: false },
  { id: 'init_14', initiator_name: 'Алексеева Наталья', initiator_email: 'n.alekseeva@company.com', initiator_phone: '+7 (777) 101-00-14', initiator_department: 'Администрация', initiator_position: 'Секретарь', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_15', initiator_name: 'Лебедев Максим', initiator_email: 'm.lebedev@company.com', initiator_phone: '+7 (777) 101-00-15', initiator_department: 'Логистика', initiator_position: 'Водитель', initiator_city: 'Караганда', is_archived: false },
  { id: 'init_16', initiator_name: 'Семенова Дарья', initiator_email: 'd.semenova@company.com', initiator_phone: '+7 (777) 101-00-16', initiator_department: 'HR', initiator_position: 'Рекрутер', initiator_city: 'Астана', is_archived: false },
  { id: 'init_17', initiator_name: 'Егоров Виктор', initiator_email: 'v.egorov@company.com', initiator_phone: '+7 (777) 101-00-17', initiator_department: 'Производство', initiator_position: 'Главный инженер', initiator_city: 'Атырау', is_archived: false },
  { id: 'init_18', initiator_name: 'Павлова Юлия', initiator_email: 'y.pavlova@company.com', initiator_phone: '+7 (777) 101-00-18', initiator_department: 'Маркетинг', initiator_position: 'SMM-менеджер', initiator_city: 'Алматы', is_archived: false },
  { id: 'init_19', initiator_name: 'Козлов Артем', initiator_email: 'a.kozlov@company.com', initiator_phone: '+7 (777) 101-00-19', initiator_department: 'IT Отдел', initiator_position: 'Техническая поддержка', initiator_city: 'Астана', is_archived: false },
  { id: 'init_20', initiator_name: 'Степанова Екатерина', initiator_email: 'e.stepanova@company.com', initiator_phone: '+7 (777) 101-00-20', initiator_department: 'Финансы', initiator_position: 'Аналитик', initiator_city: 'Алматы', is_archived: false },
];

// --- 2. Requests (120 items, 10 per month for 2025) ---

const generateRequests = (): RawRequestItem[] => {
    const requests: RawRequestItem[] = [];
    const activeSpecialists = mockSpecialists.filter(s => s.specialist_role !== SpecialistRole.Guest);
    let counter = 1;

    // Helper themes map
    const themesMap: Record<string, string[]> = {
        'rcat_1': ['Не включается монитор', 'Замена клавиатуры', 'Шум в системном блоке', 'Ноутбук перегревается', 'Не работает проектор', 'Замена мыши', 'Подключение второго монитора', 'Артефакты на экране', 'Не работает док-станция', 'Гул в блоке питания'],
        'rcat_2': ['Установка MS Office', 'Ошибка при запуске 1С', 'Обновление антивируса', 'Настройка Outlook', 'Установка Zoom', 'Переустановка Windows', 'Настройка ЭЦП', 'Установка драйверов', 'Активация лицензии', 'Ошибка при печати PDF'],
        'rcat_3': ['Пропал доступ к сети', 'Настройка VPN', 'Медленный Wi-Fi', 'Доступ к сетевой папке', 'Не пингуется сервер', 'Настройка IP-телефонии', 'Открытие портов', 'Сбой маршрутизации', 'Конфликт IP-адресов', 'Настройка почтового шлюза'],
        'rcat_4': ['Закупка нового ноутбука', 'Лицензия Adobe Photoshop', 'Покупка гарнитуры', 'Заказ SSD диска', 'Монитор 27 дюймов', 'Закупка RAM 16GB', 'Заказ сервера', 'Лицензия JetBrains', 'Закупка проектора', 'Приобретение МФУ'],
        'rcat_5': ['Замена картриджа', 'Бумага А4', 'Батарейки для мыши', 'Сетевой фильтр', 'Канцелярия', 'Патч-корд 3м', 'Маркеры для доски', 'Средство для чистки экранов', 'Стяжки для кабелей', 'Тонер для Kyocera'],
    };

    for (let month = 0; month < 12; month++) {
        for (let i = 0; i < 10; i++) {
            const id = `req_2025_${month}_${i}`;
            const number = `2025-${String(counter).padStart(3, '0')}`;
            counter++;

            const initiator = mockInitiators[Math.floor(Math.random() * mockInitiators.length)];
            const specialist = activeSpecialists[Math.floor(Math.random() * activeSpecialists.length)];
            const category = mockRequestCategories[Math.floor(Math.random() * mockRequestCategories.length)];
            const priority = mockRequestPriorities[Math.floor(Math.random() * mockRequestPriorities.length)];
            
            // 70% Closed, 20% Open, 10% In Progress
            let status = mockRequestStatuses[2]; // Closed
            const statusRoll = Math.random();
            if (statusRoll > 0.8) status = mockRequestStatuses[0]; // Open
            else if (statusRoll > 0.7) status = mockRequestStatuses[1]; // In Progress

            const themeOptions = themesMap[category.id] || ['Общий запрос'];
            const theme = themeOptions[Math.floor(Math.random() * themeOptions.length)];

            // Create date in 2025
            const day = Math.floor(Math.random() * 28) + 1;
            const hour = Math.floor(Math.random() * 9) + 9; // 09:00 - 18:00
            const createdDate = new Date(2025, month, day, hour, Math.floor(Math.random() * 60));
            
            let closedDate: string | undefined = undefined;
            if (status.name === RequestStatus.Closed) {
                const closeDelayHours = Math.floor(Math.random() * 48) + 1;
                const closeD = new Date(createdDate);
                closeD.setHours(createdDate.getHours() + closeDelayHours);
                closedDate = closeD.toISOString();
            }

            requests.push({
                id,
                request_number: number,
                request_theme: theme,
                request_description: `Автоматически сгенерированная заявка. Инициатор: ${initiator.initiator_name}. Требуется: ${theme}.`,
                initiator_id: initiator.id,
                specialist_id: specialist.id,
                category_id: category.id,
                priority_id: priority.id,
                status_id: status.id,
                request_created_at: createdDate.toISOString(),
                request_closed_at: closedDate
            });
        }
    }
    // Sort descending
    return requests.sort((a, b) => new Date(b.request_created_at).getTime() - new Date(a.request_created_at).getTime());
};

export const mockRequests: RawRequestItem[] = generateRequests();

// --- 3. Equipment (30 items) ---

export const mockEquipment: RawEquipmentItem[] = [
    { id: 'eq_01', equipment_name: 'HP ProBook 450 G8', equipment_inv_number: 'INV-001', equipment_serial_number: '5CD12301', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_4', responsible_id: 'init_01', equipment_added_at: '2024-01-10T09:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_02', equipment_name: 'Dell Latitude 5420', equipment_inv_number: 'INV-002', equipment_serial_number: '8H2K02', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_3', responsible_id: 'init_02', equipment_added_at: '2024-02-15T10:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_03', equipment_name: 'Lenovo ThinkPad E15', equipment_inv_number: 'INV-003', equipment_serial_number: 'PF2X03', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_5', responsible_id: 'init_03', equipment_added_at: '2024-03-20T11:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_04', equipment_name: 'Monitor Dell P2419H', equipment_inv_number: 'INV-004', equipment_serial_number: 'CN-04', type_id: 'eqt_2', status_id: 'eqs_2', location_id: 'loc_4', responsible_id: 'init_01', equipment_added_at: '2024-01-10T09:05:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_05', equipment_name: 'Monitor HP E243', equipment_inv_number: 'INV-005', equipment_serial_number: '3CQ05', type_id: 'eqt_2', status_id: 'eqs_2', location_id: 'loc_3', responsible_id: 'init_02', equipment_added_at: '2024-02-15T10:05:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_06', equipment_name: 'Kyocera ECOSYS M2040dn', equipment_inv_number: 'INV-006', equipment_serial_number: 'V8206', type_id: 'eqt_4', status_id: 'eqs_3', location_id: 'loc_3', responsible_id: null, equipment_added_at: '2023-11-01T12:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_07', equipment_name: 'HP LaserJet Pro M404dn', equipment_inv_number: 'INV-007', equipment_serial_number: 'PHJ07', type_id: 'eqt_3', status_id: 'eqs_3', location_id: 'loc_4', responsible_id: null, equipment_added_at: '2023-12-05T13:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_08', equipment_name: 'MacBook Air M1', equipment_inv_number: 'INV-008', equipment_serial_number: 'FVFG08', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_5', responsible_id: 'init_06', equipment_added_at: '2024-04-10T09:30:00Z', created_by_id: 'user_spec_1' },
    { id: 'eq_09', equipment_name: 'iPad Pro 11', equipment_inv_number: 'INV-009', equipment_serial_number: 'DMPZ09', type_id: 'eqt_6', status_id: 'eqs_2', location_id: 'loc_5', responsible_id: 'init_04', equipment_added_at: '2024-05-05T10:00:00Z', created_by_id: 'user_spec_1' },
    { id: 'eq_10', equipment_name: 'Cisco Switch 2960', equipment_inv_number: 'INV-010', equipment_serial_number: 'FOC10', type_id: 'eqt_5', status_id: 'eqs_3', location_id: 'loc_2', responsible_id: 'user_admin_1', equipment_added_at: '2023-01-20T00:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_11', equipment_name: 'Dell PowerEdge R740', equipment_inv_number: 'INV-011', equipment_serial_number: 'J9K11', type_id: 'eqt_5', status_id: 'eqs_3', location_id: 'loc_2', responsible_id: 'user_admin_1', equipment_added_at: '2023-01-25T00:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_12', equipment_name: 'HP ProBook 450 G9', equipment_inv_number: 'INV-012', equipment_serial_number: '5CD12', type_id: 'eqt_1', status_id: 'eqs_1', location_id: 'loc_1', responsible_id: null, equipment_added_at: '2024-06-01T14:00:00Z', created_by_id: 'user_spec_2' },
    { id: 'eq_13', equipment_name: 'Samsung F24T35', equipment_inv_number: 'INV-013', equipment_serial_number: 'Z1V13', type_id: 'eqt_2', status_id: 'eqs_1', location_id: 'loc_1', responsible_id: null, equipment_added_at: '2024-06-01T14:05:00Z', created_by_id: 'user_spec_2' },
    { id: 'eq_14', equipment_name: 'Samsung F24T35', equipment_inv_number: 'INV-014', equipment_serial_number: 'Z1V14', type_id: 'eqt_2', status_id: 'eqs_1', location_id: 'loc_1', responsible_id: null, equipment_added_at: '2024-06-01T14:06:00Z', created_by_id: 'user_spec_2' },
    { id: 'eq_15', equipment_name: 'Logitech K120', equipment_inv_number: 'INV-015', equipment_serial_number: 'N/A', type_id: 'eqt_7', status_id: 'eqs_2', location_id: 'loc_4', responsible_id: 'init_01', equipment_added_at: '2024-01-10T09:10:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_16', equipment_name: 'Logitech B100', equipment_inv_number: 'INV-016', equipment_serial_number: 'N/A', type_id: 'eqt_7', status_id: 'eqs_2', location_id: 'loc_4', responsible_id: 'init_01', equipment_added_at: '2024-01-10T09:10:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_17', equipment_name: 'HP EliteBook 840 G5', equipment_inv_number: 'INV-017', equipment_serial_number: '5CG17', type_id: 'eqt_1', status_id: 'eqs_4', location_id: 'loc_6', responsible_id: null, equipment_added_at: '2022-05-15T10:00:00Z', created_by_id: 'user_admin_2' },
    { id: 'eq_18', equipment_name: 'Canon MF3010', equipment_inv_number: 'INV-018', equipment_serial_number: 'KG18', type_id: 'eqt_3', status_id: 'eqs_4', location_id: 'loc_6', responsible_id: null, equipment_added_at: '2022-08-20T11:30:00Z', created_by_id: 'user_admin_2' },
    { id: 'eq_19', equipment_name: 'Acer TravelMate P2', equipment_inv_number: 'INV-019', equipment_serial_number: 'NXM19', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_5', responsible_id: 'init_11', equipment_added_at: '2023-09-10T09:00:00Z', created_by_id: 'user_spec_1' },
    { id: 'eq_20', equipment_name: 'Monitor LG 27MK600', equipment_inv_number: 'INV-020', equipment_serial_number: '90520', type_id: 'eqt_2', status_id: 'eqs_2', location_id: 'loc_5', responsible_id: 'init_11', equipment_added_at: '2023-09-10T09:05:00Z', created_by_id: 'user_spec_1' },
    { id: 'eq_21', equipment_name: 'APC Smart-UPS 1000', equipment_inv_number: 'INV-021', equipment_serial_number: 'AS21', type_id: 'eqt_5', status_id: 'eqs_3', location_id: 'loc_2', responsible_id: 'user_admin_1', equipment_added_at: '2023-02-15T14:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_22', equipment_name: 'Asus ExpertBook B1', equipment_inv_number: 'INV-022', equipment_serial_number: 'L3N22', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_3', responsible_id: 'init_10', equipment_added_at: '2024-03-25T10:00:00Z', created_by_id: 'user_spec_2' },
    { id: 'eq_23', equipment_name: 'Samsung Galaxy Tab S7', equipment_inv_number: 'INV-023', equipment_serial_number: 'R5223', type_id: 'eqt_6', status_id: 'eqs_2', location_id: 'loc_5', responsible_id: 'init_03', equipment_added_at: '2024-01-30T16:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_24', equipment_name: 'Epson L805', equipment_inv_number: 'INV-024', equipment_serial_number: 'X5524', type_id: 'eqt_3', status_id: 'eqs_1', location_id: 'loc_1', responsible_id: null, equipment_added_at: '2024-05-20T11:00:00Z', created_by_id: 'user_spec_1' },
    { id: 'eq_25', equipment_name: 'HP ProBook 450 G8', equipment_inv_number: 'INV-025', equipment_serial_number: '5CD25', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_4', responsible_id: 'init_12', equipment_added_at: '2024-01-15T09:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_26', equipment_name: 'Monitor Dell P2419H', equipment_inv_number: 'INV-026', equipment_serial_number: 'CN-26', type_id: 'eqt_2', status_id: 'eqs_2', location_id: 'loc_4', responsible_id: 'init_12', equipment_added_at: '2024-01-15T09:05:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_27', equipment_name: 'Старый ПК', equipment_inv_number: 'INV-027', equipment_serial_number: 'N/A', type_id: 'eqt_5', status_id: 'eqs_5', location_id: 'loc_1', responsible_id: null, equipment_added_at: '2020-01-01T10:00:00Z', created_by_id: 'user_admin_1' },
    { id: 'eq_28', equipment_name: 'Сломанный монитор', equipment_inv_number: 'INV-028', equipment_serial_number: 'N/A', type_id: 'eqt_2', status_id: 'eqs_5', location_id: 'loc_6', responsible_id: null, equipment_added_at: '2021-05-10T12:00:00Z', created_by_id: 'user_admin_2' },
    { id: 'eq_29', equipment_name: 'Lenovo V15', equipment_inv_number: 'INV-029', equipment_serial_number: 'MP129', type_id: 'eqt_1', status_id: 'eqs_2', location_id: 'loc_3', responsible_id: 'init_16', equipment_added_at: '2024-07-01T09:00:00Z', created_by_id: 'user_spec_2' },
    { id: 'eq_30', equipment_name: 'Xerox Phaser 3020', equipment_inv_number: 'INV-030', equipment_serial_number: '32530', type_id: 'eqt_3', status_id: 'eqs_1', location_id: 'loc_1', responsible_id: null, equipment_added_at: '2024-07-05T10:00:00Z', created_by_id: 'user_spec_1' },
];

// --- 4. Consumables (20 items) ---

export const mockConsumables: ConsumableItem[] = [
    { id: 'con_01', consumable_name: 'Бумага A4 SvetoCopy Classic', type_id: 'ct_2', type_name: 'Бумага', type_color: '#0EA5E9', consumable_quantity: 45, consumable_unit: 'пачка', consumable_min_stock: 10, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2025-01-10T09:00:00Z' },
    { id: 'con_02', consumable_name: 'Картридж HP CE285A (85A)', type_id: 'ct_1', type_name: 'Картридж', type_color: '#1E293B', consumable_quantity: 8, consumable_unit: 'шт.', consumable_min_stock: 3, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2025-01-12T11:30:00Z' },
    { id: 'con_03', consumable_name: 'Картридж Canon 725', type_id: 'ct_1', type_name: 'Картридж', type_color: '#1E293B', consumable_quantity: 2, consumable_unit: 'шт.', consumable_min_stock: 5, consumable_status: ConsumableStatus.LowStock, consumable_status_color: '#F59E0B', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2025-01-15T14:20:00Z' },
    { id: 'con_04', consumable_name: 'Мышь проводная Logitech B100', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 12, consumable_unit: 'шт.', consumable_min_stock: 5, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2024-12-20T10:00:00Z' },
    { id: 'con_05', consumable_name: 'Клавиатура Logitech K120 USB', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 6, consumable_unit: 'шт.', consumable_min_stock: 5, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2024-12-20T10:05:00Z' },
    { id: 'con_06', consumable_name: 'Батарейки AA Duracell', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 42, consumable_unit: 'шт.', consumable_min_stock: 20, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_3', location_name: 'Бухгалтерия', location_color: '#10B981', consumable_last_update_at: '2025-01-05T09:15:00Z' },
    { id: 'con_07', consumable_name: 'Батарейки AAA Duracell', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 15, consumable_unit: 'шт.', consumable_min_stock: 20, consumable_status: ConsumableStatus.LowStock, consumable_status_color: '#F59E0B', location_id: 'loc_3', location_name: 'Бухгалтерия', location_color: '#10B981', consumable_last_update_at: '2025-01-05T09:16:00Z' },
    { id: 'con_08', consumable_name: 'Патч-корд UTP 5e 1м', type_id: 'ct_4', type_name: 'Кабели', type_color: '#6366F1', consumable_quantity: 55, consumable_unit: 'шт.', consumable_min_stock: 20, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_2', location_name: 'Серверная', location_color: '#EF4444', consumable_last_update_at: '2024-11-10T16:00:00Z' },
    { id: 'con_09', consumable_name: 'Патч-корд UTP 5e 3м', type_id: 'ct_4', type_name: 'Кабели', type_color: '#6366F1', consumable_quantity: 24, consumable_unit: 'шт.', consumable_min_stock: 10, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_2', location_name: 'Серверная', location_color: '#EF4444', consumable_last_update_at: '2024-11-10T16:05:00Z' },
    { id: 'con_10', consumable_name: 'Патч-корд UTP 5e 5м', type_id: 'ct_4', type_name: 'Кабели', type_color: '#6366F1', consumable_quantity: 4, consumable_unit: 'шт.', consumable_min_stock: 5, consumable_status: ConsumableStatus.LowStock, consumable_status_color: '#F59E0B', location_id: 'loc_2', location_name: 'Серверная', location_color: '#EF4444', consumable_last_update_at: '2024-11-10T16:10:00Z' },
    { id: 'con_11', consumable_name: 'Маркер для доски (Черный)', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 18, consumable_unit: 'шт.', consumable_min_stock: 5, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_4', location_name: 'Офис 101', location_color: '#F59E0B', consumable_last_update_at: '2025-01-20T10:00:00Z' },
    { id: 'con_12', consumable_name: 'Маркер для доски (Синий)', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 11, consumable_unit: 'шт.', consumable_min_stock: 5, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_4', location_name: 'Офис 101', location_color: '#F59E0B', consumable_last_update_at: '2025-01-20T10:00:00Z' },
    { id: 'con_13', consumable_name: 'Степлер №10', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 0, consumable_unit: 'шт.', consumable_min_stock: 3, consumable_status: ConsumableStatus.OutOfStock, consumable_status_color: '#EF4444', location_id: 'loc_3', location_name: 'Бухгалтерия', location_color: '#10B981', consumable_last_update_at: '2025-01-25T17:00:00Z' },
    { id: 'con_14', consumable_name: 'Скобы для степлера №10', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 25, consumable_unit: 'пачка', consumable_min_stock: 5, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_3', location_name: 'Бухгалтерия', location_color: '#10B981', consumable_last_update_at: '2025-01-05T09:20:00Z' },
    { id: 'con_15', consumable_name: 'USB Флеш-накопитель 64GB', type_id: 'ct_5', type_name: 'Комплектующие', type_color: '#8B5CF6', consumable_quantity: 2, consumable_unit: 'шт.', consumable_min_stock: 5, consumable_status: ConsumableStatus.LowStock, consumable_status_color: '#F59E0B', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2024-12-15T11:00:00Z' },
    { id: 'con_16', consumable_name: 'Салфетки для оргтехники', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 14, consumable_unit: 'туба', consumable_min_stock: 5, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2025-01-10T09:30:00Z' },
    { id: 'con_17', consumable_name: 'Сжатый воздух 400мл', type_id: 'ct_3', type_name: 'Канцелярия', type_color: '#F59E0B', consumable_quantity: 3, consumable_unit: 'баллон', consumable_min_stock: 5, consumable_status: ConsumableStatus.LowStock, consumable_status_color: '#F59E0B', location_id: 'loc_6', location_name: 'Ремонтная зона', location_color: '#D97706', consumable_last_update_at: '2025-01-28T15:00:00Z' },
    { id: 'con_18', consumable_name: 'Коннектор RJ-45', type_id: 'ct_4', type_name: 'Кабели', type_color: '#6366F1', consumable_quantity: 185, consumable_unit: 'шт.', consumable_min_stock: 50, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_2', location_name: 'Серверная', location_color: '#EF4444', consumable_last_update_at: '2024-10-01T12:00:00Z' },
    { id: 'con_19', consumable_name: 'Стяжки нейлоновые 200мм', type_id: 'ct_4', type_name: 'Кабели', type_color: '#6366F1', consumable_quantity: 8, consumable_unit: 'пачка', consumable_min_stock: 2, consumable_status: ConsumableStatus.InStock, consumable_status_color: '#10B981', location_id: 'loc_2', location_name: 'Серверная', location_color: '#EF4444', consumable_last_update_at: '2024-10-05T12:00:00Z' },
    { id: 'con_20', consumable_name: 'Тонер Kyocera TK-1170', type_id: 'ct_1', type_name: 'Картридж', type_color: '#1E293B', consumable_quantity: 0, consumable_unit: 'шт.', consumable_min_stock: 2, consumable_status: ConsumableStatus.OutOfStock, consumable_status_color: '#EF4444', location_id: 'loc_1', location_name: 'Склад IT', location_color: '#3B82F6', consumable_last_update_at: '2025-01-30T09:00:00Z' }
];

// --- Request Consumables Logic (Populate history for Consumable Requests) ---
const generateRequestConsumables = (): RequestConsumable[] => {
    const links: RequestConsumable[] = [];
    const targetRequests = mockRequests.filter(r => r.category_id === 'rcat_5'); // rcat_5 = Расходники

    targetRequests.forEach(req => {
        // Add 1-2 random consumables to this request
        const itemsCount = Math.floor(Math.random() * 2) + 1;
        
        for (let i = 0; i < itemsCount; i++) {
            const randomConsumable = mockConsumables[Math.floor(Math.random() * mockConsumables.length)];
            
            // Avoid duplicates in the same request
            if (!links.some(l => l.request_id === req.id && l.consumable_id === randomConsumable.id)) {
                links.push({
                    id: `rc_${req.id}_${i}`,
                    request_id: req.id,
                    consumable_id: randomConsumable.id,
                    quantity_used: Math.floor(Math.random() * 3) + 1 // 1 to 3 qty
                });
            }
        }
    });
    return links;
};

export const mockRequestConsumables: RequestConsumable[] = generateRequestConsumables();

// --- History Logs Logic (Populate transactions) ---
const generateHistoryLogs = (): HistoryLogItem[] => {
    const logs: HistoryLogItem[] = [];

    // Calculate usage per consumable to determine logical initial stock
    const usageMap = new Map<string, number>();
    mockRequestConsumables.forEach(rc => {
        const current = usageMap.get(rc.consumable_id) || 0;
        usageMap.set(rc.consumable_id, current + rc.quantity_used);
    });

    // 1. Initial Stock Logs (Creation)
    mockConsumables.forEach(c => {
         const totalUsed = usageMap.get(c.id) || 0;
         const initialStock = c.consumable_quantity + totalUsed;

         logs.push({
            id: `hist_create_${c.id}`,
            target_id: c.id,
            target_type: 'consumable',
            specialist_id: 'user_admin_1',
            specialist_name: 'Александр Администраторов',
            action: 'Создание',
            details: `Начальный остаток: ${initialStock} ${c.consumable_unit}`,
            timestamp: '2024-01-01T09:00:00Z'
         });
    });

    // 2. Usage Logs based on RequestConsumables
    mockRequestConsumables.forEach(rc => {
        const req = mockRequests.find(r => r.id === rc.request_id);
        const con = mockConsumables.find(c => c.id === rc.consumable_id);
        
        // Find specialist name safely
        const specialist = mockSpecialists.find(s => s.id === req?.specialist_id);
        const specialistName = specialist ? specialist.specialist_name : 'Специалист';

        if (req && con) {
            logs.push({
                id: `hist_use_${rc.id}`,
                target_id: rc.consumable_id,
                target_type: 'consumable',
                specialist_id: req.specialist_id,
                specialist_name: specialistName,
                action: 'Списание',
                details: `Списано ${rc.quantity_used} ${con.consumable_unit} по заявке ${req.request_number}`,
                timestamp: req.request_created_at,
                linked_entity_id: req.id,
                linked_entity_type: 'request'
            });
        }
    });

    // 3. Equipment Logs
    mockEquipment.forEach(eq => {
         logs.push({
            id: `hist_eq_create_${eq.id}`,
            target_id: eq.id,
            target_type: 'equipment',
            specialist_id: eq.created_by_id || 'user_admin_1',
            specialist_name: mockSpecialists.find(s => s.id === (eq.created_by_id || 'user_admin_1'))?.specialist_name || 'Администратор',
            action: 'Принятие к учету',
            details: `Актив создан. Статус: На складе`,
            timestamp: eq.equipment_added_at
         });
         // If issued
         if (eq.responsible_id) {
             // find responsible name
             const resp = mockInitiators.find(i => i.id === eq.responsible_id)?.initiator_name || 'Сотрудник';
             logs.push({
                id: `hist_eq_issue_${eq.id}`,
                target_id: eq.id,
                target_type: 'equipment',
                specialist_id: 'user_admin_1',
                specialist_name: 'Александр Администраторов',
                action: 'Выдача',
                details: `Выдано сотруднику: ${resp}`,
                timestamp: new Date(new Date(eq.equipment_added_at).getTime() + 86400000).toISOString() // +1 day
             });
         }
    });

    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const mockHistoryLogs: HistoryLogItem[] = generateHistoryLogs();

// Clear other transactional data
export const mockRequestAttachments: RequestAttachment[] = [];
export const mockNotifications: NotificationItem[] = [];

// --- 5. Maintenance Tasks (Recurring Patterns) ---
export const mockMaintenanceTasks: RawMaintenanceTask[] = [
    // --- Daily (3 items) ---
    {
        id: 'mt_d_1',
        title: 'Ежедневная проверка резервных копий',
        description: 'Проверка логов Veeam Backup, верификация целостности последних точек восстановления.',
        equipment_id: 'eq_11', // Dell PowerEdge R740
        specialist_id: 'user_admin_1',
        category_id: 'mc_5', // Профилактика
        scheduled_date: '2025-01-01T09:00:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Daily,
        recurrence_interval: 1
    },
    {
        id: 'mt_d_2',
        title: 'Мониторинг температуры в серверной',
        description: 'Снятие показаний с датчиков, проверка работы кондиционеров.',
        equipment_id: 'eq_10', // Cisco Switch
        specialist_id: 'user_spec_1',
        category_id: 'mc_1', // ТО
        scheduled_date: '2025-01-01T14:00:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Daily,
        recurrence_interval: 1
    },
    {
        id: 'mt_d_3',
        title: 'Визуальный осмотр ИБП',
        description: 'Проверка индикации ошибок на панели UPS.',
        equipment_id: 'eq_21', // APC Smart-UPS 1000
        specialist_id: 'user_admin_2',
        category_id: 'mc_5', // Профилактика
        scheduled_date: '2025-01-01T08:30:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Daily,
        recurrence_interval: 1
    },

    // --- Weekly (3 items) ---
    {
        id: 'mt_w_1',
        title: 'Очистка очереди печати на принт-сервере',
        description: 'Перезагрузка службы Spooler, удаление зависших заданий.',
        equipment_id: 'eq_06', // Kyocera ECOSYS
        specialist_id: 'user_spec_2',
        category_id: 'mc_1', // ТО
        scheduled_date: '2025-01-06T10:00:00Z', // Понедельник
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Weekly,
        recurrence_interval: 1
    },
    {
        id: 'mt_w_2',
        title: 'Антивирусное сканирование файлового сервера',
        description: 'Полная проверка дисков D: и E: на наличие угроз.',
        equipment_id: 'eq_11', // Dell PowerEdge
        specialist_id: 'user_admin_1',
        category_id: 'mc_5', // Профилактика
        scheduled_date: '2025-01-03T20:00:00Z', // Пятница вечер
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Weekly,
        recurrence_interval: 1
    },
    {
        id: 'mt_w_3',
        title: 'Проверка обновлений безопасности Windows',
        description: 'Поиск и одобрение критических обновлений в WSUS.',
        equipment_id: 'eq_11', // Dell PowerEdge
        specialist_id: 'user_admin_2',
        category_id: 'mc_3', // Модернизация
        scheduled_date: '2025-01-08T11:00:00Z', // Среда
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Weekly,
        recurrence_interval: 2 // Каждые 2 недели
    },

    // --- Monthly (3 items) ---
    {
        id: 'mt_m_1',
        title: 'Чистка фильтров кондиционеров',
        description: 'Промывка сеток внутреннего блока сплит-системы в серверной.',
        equipment_id: 'eq_27', // Старый ПК (как заглушка)
        specialist_id: 'user_spec_1',
        category_id: 'mc_1', // ТО
        scheduled_date: '2025-01-15T15:00:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Monthly,
        recurrence_interval: 1
    },
    {
        id: 'mt_m_2',
        title: 'Инвентаризация склада расходных материалов',
        description: 'Сверка фактического наличия картриджей и бумаги с данными в системе.',
        equipment_id: 'eq_12', // HP ProBook
        specialist_id: 'user_spec_2',
        category_id: 'mc_4', // Инвентаризация
        scheduled_date: '2025-01-28T09:00:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Monthly,
        recurrence_interval: 1
    },
    {
        id: 'mt_m_3',
        title: 'Тест восстановления из бэкапа',
        description: 'Выборочное восстановление случайных файлов для проверки читаемости архивов.',
        equipment_id: 'eq_11',
        specialist_id: 'user_admin_1',
        category_id: 'mc_5',
        scheduled_date: '2025-01-10T16:00:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Monthly,
        recurrence_interval: 1
    },

    // --- Yearly (3 items) ---
    {
        id: 'mt_y_1',
        title: 'Глобальная инвентаризация основных средств',
        description: 'Сканирование всех штрих-кодов оборудования в офисе.',
        equipment_id: 'eq_01', // Просто привязка
        specialist_id: 'user_dir_1',
        category_id: 'mc_4', // Инвентаризация
        scheduled_date: '2025-12-20T09:00:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Yearly,
        recurrence_interval: 1
    },
    {
        id: 'mt_y_2',
        title: 'Продление доменных имен и SSL сертификатов',
        description: 'Оплата счетов хостинг-провайдера и регистратора.',
        equipment_id: 'eq_11',
        specialist_id: 'user_admin_1',
        category_id: 'mc_3', // Модернизация
        scheduled_date: '2025-11-01T10:00:00Z',
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Yearly,
        recurrence_interval: 1
    },
    {
        id: 'mt_y_3',
        title: 'Физическая чистка серверов от пыли',
        description: 'Остановка серверов, продувка сжатым воздухом, замена термопасты при необходимости.',
        equipment_id: 'eq_11',
        specialist_id: 'user_spec_1',
        category_id: 'mc_1', // ТО
        scheduled_date: '2025-05-05T18:00:00Z', // Майские праздники
        status: MaintenanceStatus.Scheduled,
        recurrence_type: RecurrenceType.Yearly,
        recurrence_interval: 1
    }
];

// Content (10 Instructions)
export const mockInstructions: RawInstructionItem[] = [
    {
        id: 'inst_01',
        instruction_title: 'Настройка нового рабочего места сотрудника',
        category_id: 'ic_1', // Общие
        author_id: 'user_admin_1',
        instruction_created_at: '2025-01-10T09:00:00Z',
        instruction_updated_at: '2025-01-10T09:00:00Z',
        instruction_version: '1.0',
        status_id: 'is_1',
        instruction_content: `### 1. Подготовка оборудования\n- Получить ноутбук, монитор и периферию на складе.\n- Проверить наличие инвентарных номеров.\n\n### 2. Программное обеспечение\n- Установить стандартный образ Windows 10/11.\n- Установить офисный пакет, 7-Zip, Adobe Reader.\n- Ввести компьютер в домен.\n\n### 3. Учетные записи\n- Выдать логин/пароль пользователю под роспись.\n- Настроить почтовый клиент Outlook.`
    },
    {
        id: 'inst_02',
        instruction_title: 'Подключение сетевого принтера Kyocera',
        category_id: 'ic_2', // Оборудование
        author_id: 'user_spec_1',
        instruction_created_at: '2025-01-12T11:00:00Z',
        instruction_updated_at: '2025-02-01T15:30:00Z',
        instruction_version: '2.3',
        status_id: 'is_1',
        instruction_content: `### Установка драйвера\n1. Скачайте универсальный драйвер KX Driver с файлового сервера \`\\\\fs01\\distrib\\drivers\`.\n2. Запустите \`Setup.exe\` от имени администратора.\n\n### Настройка\n- Выберите "Поиск устройств".\n- Выберите нужный принтер из списка (например, *Kyocera ECOSYS M2040dn*).\n- Установите галочку "Использовать как принтер по умолчанию".`
    },
    {
        id: 'inst_03',
        instruction_title: 'Настройка VPN-доступа (OpenVPN)',
        category_id: 'ic_3', // Безопасность
        author_id: 'user_admin_1',
        instruction_created_at: '2025-01-15T10:00:00Z',
        instruction_updated_at: '2025-01-15T10:00:00Z',
        instruction_version: '1.0',
        status_id: 'is_1',
        instruction_content: `### Получение конфигурации\nЗапросите файл конфигурации \`.ovpn\` у системного администратора.\n\n### Установка клиента\n1. Установите OpenVPN Connect.\n2. Импортируйте профиль из файла.\n3. Введите учетные данные домена (LDAP).\n\n**Важно:** Подключение разрешено только с корпоративных ноутбуков.`
    },
    {
        id: 'inst_04',
        instruction_title: 'Смена пароля доменной учетной записи',
        category_id: 'ic_3', // Безопасность
        author_id: 'user_admin_2',
        instruction_created_at: '2025-01-20T09:00:00Z',
        instruction_updated_at: '2025-03-10T11:20:00Z',
        instruction_version: '1.5',
        status_id: 'is_1',
        instruction_content: `### Через Ctrl+Alt+Del\n1. Находясь в офисной сети, нажмите \`Ctrl + Alt + Del\`.\n2. Выберите пункт "Сменить пароль".\n3. Введите старый пароль и дважды новый.\n\n### Требования к паролю\n- Минимум 8 символов.\n- Заглавные и строчные буквы.\n- Цифры или спецсимволы.\n- Не должен совпадать с 3 предыдущими паролями.`
    },
    {
        id: 'inst_05',
        instruction_title: 'Архивация почты в MS Outlook',
        category_id: 'ic_1', // Общие
        author_id: 'user_spec_2',
        instruction_created_at: '2025-02-05T14:00:00Z',
        instruction_updated_at: '2025-02-05T14:00:00Z',
        instruction_version: '1.0',
        status_id: 'is_1',
        instruction_content: `### Настройка автоархивации\n1. Откройте Файл -> Параметры -> Дополнительно.\n2. Нажмите "Настройка автоархивации".\n3. Выберите интервал (например, каждые 14 дней).\n4. Укажите папку для PST-файла (рекомендуется диск D:).\n\n*Это поможет освободить место на почтовом сервере.*`
    },
    {
        id: 'inst_06',
        instruction_title: 'Выдача гостевого доступа к Wi-Fi',
        category_id: 'ic_3', // Безопасность
        author_id: 'user_admin_1',
        instruction_created_at: '2025-02-10T16:00:00Z',
        instruction_updated_at: '2025-02-10T16:00:00Z',
        instruction_version: '1.1',
        status_id: 'is_1',
        instruction_content: `### Сеть Guest-Net\nПароль меняется ежемесячно. Текущий пароль можно найти на портале техподдержки в разделе "Закрепленные".\n\n**Правила:**\n- Доступ только для гостей и личных устройств сотрудников.\n- Доступ к внутренним ресурсам (1С, файловый сервер) закрыт.`
    },
    {
        id: 'inst_07',
        instruction_title: 'Действия при утере пропуска (СКУД)',
        category_id: 'ic_3', // Безопасность
        author_id: 'user_admin_2',
        instruction_created_at: '2025-02-15T09:30:00Z',
        instruction_updated_at: '2025-02-15T09:30:00Z',
        instruction_version: '1.0',
        status_id: 'is_1',
        instruction_content: `1. **Немедленно** сообщить в Службу Безопасности по тел. 112.\n2. Создать заявку в ServiceDesk на блокировку старого пропуска.\n3. Оформить заявку на выпуск дубликата (требуется согласование руководителя).\n4. Получить временный пропуск на ресепшн.`
    },
    {
        id: 'inst_08',
        instruction_title: 'Подача заявки на закупку оборудования',
        category_id: 'ic_1', // Общие
        author_id: 'user_spec_1',
        instruction_created_at: '2025-03-01T10:00:00Z',
        instruction_updated_at: '2025-03-01T10:00:00Z',
        instruction_version: '2.0',
        status_id: 'is_1',
        instruction_content: `### Процесс\n1. Создать заявку в категории "Закупки".\n2. В описании указать:\n   - Тип оборудования.\n   - Обоснование необходимости.\n   - Примерную стоимость или ссылку на товар.\n3. Дождаться согласования бюджета.\n\n*Срок рассмотрения: до 3 рабочих дней.*`
    },
    {
        id: 'inst_09',
        instruction_title: 'Использование проектора в переговорной №1',
        category_id: 'ic_2', // Оборудование
        author_id: 'user_spec_2',
        instruction_created_at: '2025-03-05T11:00:00Z',
        instruction_updated_at: '2025-03-05T11:00:00Z',
        instruction_version: '1.0',
        status_id: 'is_1',
        instruction_content: `### Подключение\n1. Подключите HDMI кабель к ноутбуку.\n2. Нажмите кнопку Power на пульте.\n3. Если изображения нет, нажмите \`Win + P\` и выберите "Дублировать".\n\n### Завершение работы\n- Нажмите кнопку Power дважды для выключения.\n- **Не отключайте питание**, пока вентилятор не остановится.`
    },
    {
        id: 'inst_10',
        instruction_title: 'Плановая антивирусная проверка',
        category_id: 'ic_3', // Безопасность
        author_id: 'user_admin_1',
        instruction_created_at: '2025-03-20T15:00:00Z',
        instruction_updated_at: '2025-03-20T15:00:00Z',
        instruction_version: '1.0',
        status_id: 'is_1',
        instruction_content: `Антивирус Kaspersky настроен на автоматическую проверку каждую пятницу в 12:00.\n\n**Если найдена угроза:**\n1. Не пытайтесь лечить файл самостоятельно.\n2. Отключите ПК от сети (выдерните кабель).\n3. Вызовите специалиста ИБ.`
    }
];

export const mockInstructionScreenshots: InstructionScreenshot[] = [];
