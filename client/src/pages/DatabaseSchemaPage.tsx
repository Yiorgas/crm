
import * as React from 'react';
import DynamicIcon from '../components/icons';
import { IconName } from '../components/icons';

// ... (Existing types and components remain same) ...
interface Field {
    name: string;
    type: string;
    description: string;
    pk?: boolean;
    fk?: { table: string; field: string };
}

interface TableSchema {
    name: string;
    icon: IconName;
    description: string;
    fields: Field[];
}

const dbSchema: TableSchema[] = [
    // ... (Existing Tables) ...
    {
        name: 'requests',
        icon: 'RequestsIcon',
        description: 'Основная таблица для хранения заявок от пользователей.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный идентификатор заявки.', pk: true },
            { name: 'request_number', type: 'VARCHAR(20)', description: 'Номер заявки (например, 2025-001).' },
            { name: 'request_theme', type: 'VARCHAR(255)', description: 'Краткая тема заявки.' },
            { name: 'request_description', type: 'TEXT', description: 'Полное описание проблемы.' },
            { name: 'initiator_id', type: 'UUID', description: 'Кто создал заявку.', fk: { table: 'initiators', field: 'id' } },
            { name: 'specialist_id', type: 'UUID', description: 'Назначенный специалист.', fk: { table: 'specialists', field: 'id' } },
            { name: 'category_id', type: 'UUID', description: 'Категория заявки.', fk: { table: 'request_categories', field: 'id' } },
            { name: 'priority_id', type: 'UUID', description: 'Приоритет заявки.', fk: { table: 'request_priorities', field: 'id' } },
            { name: 'status_id', type: 'UUID', description: 'Статус заявки.', fk: { table: 'request_statuses', field: 'id' } },
            { name: 'request_created_at', type: 'TIMESTAMP', description: 'Дата и время создания.' },
            { name: 'request_closed_at', type: 'TIMESTAMP', description: 'Дата закрытия. Автоматически устанавливается при смене статуса на "Закрыта".' },
        ]
    },
    // ... (All other existing tables: maintenance, notifications, request_consumables, initiators, specialists, equipment, consumables, history_logs, request_attachments, instructions, instruction_screenshots, directories) ...
    {
        name: 'maintenance',
        icon: 'WrenchScrewdriverIcon',
        description: 'Таблица для планирования и учета технических работ (ППР). Поддерживает регулярные события.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID задачи.', pk: true },
            { name: 'title', type: 'VARCHAR(255)', description: 'Название работ.' },
            { name: 'description', type: 'TEXT', description: 'Описание работ (nullable).' },
            { name: 'equipment_id', type: 'UUID', description: 'Связанное оборудование.', fk: { table: 'equipment', field: 'id' } },
            { name: 'specialist_id', type: 'UUID', description: 'Исполнитель.', fk: { table: 'specialists', field: 'id' } },
            { name: 'category_id', type: 'UUID', description: 'Категория работ.', fk: { table: 'maintenance_categories', field: 'id' } },
            { name: 'status', type: 'ENUM', description: 'Статус (Scheduled, InProgress, Completed, Overdue - вычисляется динамически).' },
            { name: 'scheduled_date', type: 'DATE', description: 'Плановая дата выполнения.' },
            { name: 'completion_date', type: 'DATE', description: 'Фактическая дата выполнения (nullable).' },
            { name: 'recurrence_type', type: 'ENUM', description: 'Тип повторения (None, Daily, Weekly, Monthly, Yearly).' },
            { name: 'recurrence_interval', type: 'INTEGER', description: 'Интервал повторения.' },
            { name: 'recurrence_end_date', type: 'DATE', description: 'Дата окончания серии повторений (nullable).' },
            { name: 'original_task_id', type: 'UUID', description: 'Ссылка на родительскую задачу для исключений (nullable).' },
        ]
    },
    {
        name: 'notifications',
        icon: 'BellIcon',
        description: 'Системные уведомления для пользователей.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID уведомления.', pk: true },
            { name: 'title', type: 'VARCHAR(255)', description: 'Заголовок.' },
            { name: 'message', type: 'TEXT', description: 'Текст уведомления.' },
            { name: 'type', type: 'ENUM', description: 'Тип (info, success, warning, error).' },
            { name: 'is_read', type: 'BOOLEAN', description: 'Статус прочтения.' },
            { name: 'created_at', type: 'TIMESTAMP', description: 'Время создания.' },
            { name: 'link', type: 'VARCHAR(255)', description: 'Внутренняя ссылка для перехода.' },
        ]
    },
    {
        name: 'request_consumables',
        icon: 'PaperclipIcon',
        description: 'Связующая таблица для учета расходников, использованных в заявках.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID записи.', pk: true },
            { name: 'request_id', type: 'UUID', description: 'ID связанной заявки.', fk: { table: 'requests', field: 'id' } },
            { name: 'consumable_id', type: 'UUID', description: 'ID связанного расходника.', fk: { table: 'consumables', field: 'id' } },
            { name: 'quantity_used', type: 'INTEGER', description: 'Количество использованных единиц.' },
        ]
    },
     {
        name: 'initiators',
        icon: 'InitiatorsIcon',
        description: 'Справочник инициаторов заявок (сотрудники компании-клиента).',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID инициатора.', pk: true },
            { name: 'initiator_name', type: 'VARCHAR(100)', description: 'Полное имя инициатора.' },
            { name: 'initiator_email', type: 'VARCHAR(100)', description: 'Электронная почта.' },
            { name: 'initiator_phone', type: 'VARCHAR(50)', description: 'Контактный телефон.' },
            { name: 'initiator_department', type: 'VARCHAR(100)', description: 'Отдел/департамент.' },
            { name: 'initiator_position', type: 'VARCHAR(100)', description: 'Должность.' },
            { name: 'initiator_city', type: 'VARCHAR(100)', description: 'Город.' },
            { name: 'is_archived', type: 'BOOLEAN', description: 'Флаг архивации записи.' },
        ]
    },
    {
        name: 'specialists',
        icon: 'UserCircleIcon',
        description: 'Специалисты системы (провайдер услуг).',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный идентификатор специалиста.', pk: true },
            { name: 'specialist_name', type: 'VARCHAR(100)', description: 'Полное имя специалиста.' },
            { name: 'specialist_email', type: 'VARCHAR(100)', description: 'Электронная почта.' },
            { name: 'specialist_login', type: 'VARCHAR(50)', description: 'Логин для входа.' },
            { name: 'specialist_phone', type: 'VARCHAR(50)', description: 'Контактный телефон.' },
            { name: 'specialist_password_hash', type: 'VARCHAR(255)', description: 'Хэш пароля.' },
            { name: 'specialist_avatar_url', type: 'VARCHAR(255)', description: 'URL-адрес аватара.' },
            { name: 'specialist_role', type: 'ENUM', description: 'Роль (Специалист, Администратор, Руководитель, Гость).' },
            { name: 'specialist_status', type: 'ENUM', description: 'Статус (Активен, Заблокирован).' },
            { name: 'specialist_last_login_at', type: 'TIMESTAMP', description: 'Время последнего входа.' },
        ]
    },
    {
        name: 'equipment',
        icon: 'EquipmentIcon',
        description: 'Оборудование и другие материальные активы.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID единицы оборудования.', pk: true },
            { name: 'equipment_name', type: 'VARCHAR(255)', description: 'Наименование актива.' },
            { name: 'equipment_inv_number', type: 'VARCHAR(50)', description: 'Инвентарный номер.' },
            { name: 'equipment_serial_number', type: 'VARCHAR(100)', description: 'Серийный номер.' },
            { name: 'type_id', type: 'UUID', description: 'Тип оборудования.', fk: { table: 'equipment_types', field: 'id' } },
            { name: 'status_id', type: 'UUID', description: 'Статус оборудования.', fk: { table: 'equipment_statuses', field: 'id' } },
            { name: 'location_id', type: 'UUID', description: 'Местоположение.', fk: { table: 'locations', field: 'id' } },
            { name: 'responsible_id', type: 'UUID', description: 'Ответственное лицо (FK к specialists.id или initiators.id).' },
            { name: 'equipment_added_at', type: 'TIMESTAMP', description: 'Дата добавления в систему.' },
            { name: 'created_by_id', type: 'UUID', description: 'ID специалиста, создавшего актив.', fk: { table: 'specialists', field: 'id' } },
        ]
    },
    {
        name: 'consumables',
        icon: 'ConsumablesIcon',
        description: 'Расходные материалы (картриджи, бумага и т.д.).',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID расходника.', pk: true },
            { name: 'consumable_name', type: 'VARCHAR(255)', description: 'Наименование.' },
            { name: 'consumable_quantity', type: 'INTEGER', description: 'Текущее количество.' },
            { name: 'consumable_unit', type: 'VARCHAR(20)', description: 'Единица измерения.' },
            { name: 'consumable_min_stock', type: 'INTEGER', description: 'Минимальный остаток.' },
            { name: 'consumable_status', type: 'ENUM', description: 'Статус (В наличии, Мало, Отсутствует, Архивирован).' },
            { name: 'type_id', type: 'UUID', description: 'Тип расходника.', fk: { table: 'consumable_types', field: 'id' } },
            { name: 'location_id', type: 'UUID', description: 'Местоположение.', fk: { table: 'locations', field: 'id' } },
            { name: 'consumable_last_update_at', type: 'TIMESTAMP', description: 'Дата последнего обновления.' },
        ]
    },
     {
        name: 'history_logs',
        icon: 'ReportsIcon',
        description: 'Журнал изменений для отслеживания истории активов и расходников.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID записи лога.', pk: true },
            { name: 'target_id', type: 'UUID', description: 'ID отслеживаемого объекта.' },
            { name: 'target_type', type: 'ENUM', description: 'Тип объекта (equipment, consumable).' },
            { name: 'specialist_id', type: 'UUID', description: 'Специалист, совершивший действие.', fk: { table: 'specialists', field: 'id' } },
            { name: 'action', type: 'VARCHAR(255)', description: 'Тип действия (Создание, Изменение).' },
            { name: 'details', type: 'TEXT', description: 'Детали изменения.' },
            { name: 'timestamp', type: 'TIMESTAMP', description: 'Время совершения действия.' },
            { name: 'linked_entity_id', type: 'UUID', description: 'ID связанной сущности для перехода (Deep Link).', fk: { table: 'requests/equipment', field: 'id' } },
            { name: 'linked_entity_type', type: 'ENUM', description: 'Тип связанной сущности (request, equipment).' },
        ]
    },
    {
        name: 'request_attachments',
        icon: 'PaperclipIcon',
        description: 'Файлы, прикрепленные к заявкам.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID вложения.', pk: true },
            { name: 'request_id', type: 'UUID', description: 'Связанная заявка.', fk: { table: 'requests', field: 'id' } },
            { name: 'attachment_url', type: 'VARCHAR(255)', description: 'URL-адрес файла.' },
            { name: 'attachment_filename', type: 'VARCHAR(255)', description: 'Оригинальное имя файла.' },
            { name: 'attachment_uploaded_at', type: 'TIMESTAMP', description: 'Дата загрузки.' },
        ]
    },
    {
        name: 'instructions',
        icon: 'BookOpenIcon',
        description: 'База знаний и регламентов (markdown).',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID.', pk: true },
            { name: 'instruction_title', type: 'VARCHAR(255)', description: 'Заголовок инструкции.' },
            { name: 'instruction_content', type: 'TEXT', description: 'Содержимое в формате Markdown.' },
            { name: 'category_id', type: 'UUID', description: 'Категория.', fk: { table: 'instruction_categories', field: 'id' } },
            { name: 'author_id', type: 'UUID', description: 'Автор.', fk: { table: 'specialists', field: 'id' } },
            { name: 'status_id', type: 'UUID', description: 'Статус (Активна, Архив).', fk: { table: 'instruction_statuses', field: 'id' } },
            { name: 'instruction_version', type: 'VARCHAR(20)', description: 'Версия документа.' },
            { name: 'instruction_updated_at', type: 'TIMESTAMP', description: 'Дата последнего обновления.' },
        ]
    },
    {
        name: 'instruction_screenshots',
        icon: 'PhotoIcon',
        description: 'Изображения для инструкций.',
        fields: [
            { name: 'id', type: 'UUID', description: 'Уникальный ID.', pk: true },
            { name: 'instruction_id', type: 'UUID', description: 'Инструкция.', fk: { table: 'instructions', field: 'id' } },
            { name: 'screenshot_url', type: 'VARCHAR(255)', description: 'URL изображения.' },
            { name: 'screenshot_order', type: 'INTEGER', description: 'Порядок отображения.' },
        ]
    },
    {
        name: 'directories',
        icon: 'FolderOpenIcon',
        description: 'Системные справочники (виртуальные таблицы: statuses, types, categories, locations).',
        fields: [
            { name: 'id', type: 'UUID', description: 'ID элемента справочника.', pk: true },
            { name: 'name', type: 'VARCHAR(100)', description: 'Название.' },
            { name: 'color', type: 'VARCHAR(20)', description: 'Цвет (HEX) для UI.' },
        ]
    },
    // New Tables for Network Map
    {
        name: 'network_nodes',
        icon: 'GlobeAltIcon',
        description: 'Узлы на карте сети (ПК, Принтеры, Серверы, Мебель и т.д.).',
        fields: [
            { name: 'id', type: 'UUID', description: 'ID узла.', pk: true },
            { name: 'type', type: 'VARCHAR(50)', description: 'Тип устройства (Enum: PC, Router, Desk...).' },
            { name: 'x', type: 'INTEGER', description: 'Координата X.' },
            { name: 'y', type: 'INTEGER', description: 'Координата Y.' },
            { name: 'width', type: 'INTEGER', description: 'Ширина объекта.' },
            { name: 'height', type: 'INTEGER', description: 'Высота объекта.' },
            { name: 'label', type: 'VARCHAR(100)', description: 'Подпись.' },
            { name: 'color', type: 'VARCHAR(20)', description: 'Цвет иконки/объекта.' },
            { name: 'rotation', type: 'INTEGER', description: 'Угол поворота в градусах.' },
            { name: 'ip', type: 'VARCHAR(15)', description: 'IP адрес (опционально).' },
        ]
    },
    {
        name: 'network_links',
        icon: 'ShareIcon',
        description: 'Связи (кабели) между узлами.',
        fields: [
            { name: 'id', type: 'UUID', description: 'ID связи.', pk: true },
            { name: 'fromNodeId', type: 'UUID', description: 'Начальный узел.', fk: { table: 'network_nodes', field: 'id' } },
            { name: 'toNodeId', type: 'UUID', description: 'Конечный узел.', fk: { table: 'network_nodes', field: 'id' } },
            { name: 'type', type: 'ENUM', description: 'Тип кабеля (copper, fiber).' },
            { name: 'color', type: 'VARCHAR(20)', description: 'Цвет линии.' },
        ]
    },
    {
        name: 'network_walls',
        icon: 'StopIcon',
        description: 'Стены и архитектурные элементы карты.',
        fields: [
            { name: 'id', type: 'UUID', description: 'ID стены.', pk: true },
            { name: 'x1', type: 'INTEGER', description: 'Начало X.' },
            { name: 'y1', type: 'INTEGER', description: 'Начало Y.' },
            { name: 'x2', type: 'INTEGER', description: 'Конец X.' },
            { name: 'y2', type: 'INTEGER', description: 'Конец Y.' },
            { name: 'width', type: 'INTEGER', description: 'Толщина стены.' },
            { name: 'color', type: 'VARCHAR(20)', description: 'Цвет стены.' },
        ]
    }
];

const TableCard: React.FC<{ table: TableSchema }> = ({ table }) => (
    <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-md border dark:border-dark-border flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-slate-800/50 rounded-t-lg">
            <div className="flex items-center">
                <DynamicIcon name={table.icon} className="w-6 h-6 text-teal-custom mr-3" />
                <h3 className="text-lg font-bold text-text-main dark:text-dark-text-main">{table.name}</h3>
            </div>
            <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">{table.description}</p>
        </div>
        <div className="p-2 flex-grow overflow-x-auto">
            <table className="w-full text-sm">
                <tbody>
                    {table.fields.map((field, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-slate-700 last:border-none hover:bg-teal-custom/5 dark:hover:bg-teal-custom/10">
                            <td className="p-2.5 font-mono text-gray-700 dark:text-slate-300 w-1/3">{field.name}</td>
                            <td className="p-2.5 text-sky-700 dark:text-sky-400 font-medium w-1/4">{field.type}</td>
                            <td className="p-2.5 w-auto">
                                <div className="flex items-center space-x-2">
                                    {field.pk && <span title="Primary Key" className="px-1.5 py-0.5 text-xs font-bold text-amber-800 bg-amber-200 rounded-md">PK</span>}
                                    {field.fk && <span title={`Foreign Key to ${field.fk.table}(${field.fk.field})`} className="px-1.5 py-0.5 text-xs font-bold text-indigo-800 bg-indigo-200 rounded-md">FK</span>}
                                    <span className="text-text-secondary dark:text-dark-text-secondary text-xs">{field.description}</span>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);


const DatabaseSchemaPage: React.FC = () => {
    return (
        <div className="space-y-6">
            <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Схема базы данных (PostgreSQL)</h2>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
                    Визуальное представление таблиц, полей и связей, спроектированных для бэкенда приложения. 
                    Отражает структуру данных для генерации SQL-миграций.
                </p>
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                {dbSchema.map(table => <TableCard key={table.name} table={table} />)}
            </div>

             <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border border-gray-100 dark:border-dark-border">
                <div className="flex items-center mb-4">
                    <DynamicIcon name="RequestsIcon" className="w-7 h-7 text-teal-custom mr-3" />
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main">Связи и Нормализация</h3>
                </div>
                <div className="text-text-secondary dark:text-dark-text-secondary text-sm leading-relaxed">
                    <p>
                        База данных спроектирована в соответствии с принципами нормализации (3NF). 
                        Используются суррогатные ключи (UUID) для обеспечения уникальности и простоты миграции данных.
                        Справочники (Статусы, Категории, Приоритеты) вынесены в отдельные таблицы, но на схеме выше для краткости объединены в сущность 'directories'.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default DatabaseSchemaPage;
