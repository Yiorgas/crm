-- Initial Data for Volmax CRM

-- 1. Request Categories
INSERT INTO request_categories (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Оборудование', '#3B82F6'),
('550e8400-e29b-41d4-a716-446655440002', 'Программное обеспечение', '#8B5CF6'),
('550e8400-e29b-41d4-a716-446655440003', 'Сеть', '#10B981'),
('550e8400-e29b-41d4-a716-446655440004', 'Закупки', '#F59E0B'),
('550e8400-e29b-41d4-a716-446655440005', 'Расходники', '#6366F1')
ON CONFLICT (id) DO NOTHING;

-- 2. Request Statuses
INSERT INTO request_statuses (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440011', 'Открыта', '#3B82F6'),
('550e8400-e29b-41d4-a716-446655440012', 'В работе', '#F59E0B'),
('550e8400-e29b-41d4-a716-446655440013', 'Закрыта', '#10B981'),
('550e8400-e29b-41d4-a716-446655440014', 'Архив', '#6B7280')
ON CONFLICT (id) DO NOTHING;

-- 3. Request Priorities
INSERT INTO request_priorities (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440021', 'Низкий', '#22C55E'),
('550e8400-e29b-41d4-a716-446655440022', 'Средний', '#F59E0B'),
('550e8400-e29b-41d4-a716-446655440023', 'Высокий', '#EF4444')
ON CONFLICT (id) DO NOTHING;

-- 4. Equipment Types
INSERT INTO equipment_types (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440031', 'Ноутбук', '#3B82F6'),
('550e8400-e29b-41d4-a716-446655440032', 'Монитор', '#10B981'),
('550e8400-e29b-41d4-a716-446655440033', 'Принтер', '#6366F1'),
('550e8400-e29b-41d4-a716-446655440034', 'МФУ', '#8B5CF6'),
('550e8400-e29b-41d4-a716-446655440035', 'Сервер', '#F59E0B')
ON CONFLICT (id) DO NOTHING;

-- 5. Equipment Statuses
INSERT INTO equipment_statuses (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440041', 'На складе', '#3B82F6'),
('550e8400-e29b-41d4-a716-446655440042', 'Выдано', '#10B981'),
('550e8400-e29b-41d4-a716-446655440043', 'В использовании', '#06B6D4'),
('550e8400-e29b-41d4-a716-446655440044', 'В ремонте', '#F59E0B'),
('550e8400-e29b-41d4-a716-446655440045', 'Архив', '#6B7280')
ON CONFLICT (id) DO NOTHING;

-- 6. Locations
INSERT INTO locations (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440051', 'Склад IT', '#3B82F6'),
('550e8400-e29b-41d4-a716-446655440052', 'Серверная', '#EF4444'),
('550e8400-e29b-41d4-a716-446655440053', 'Бухгалтерия', '#10B981'),
('550e8400-e29b-41d4-a716-446655440054', 'Офис 101', '#F59E0B')
ON CONFLICT (id) DO NOTHING;

-- 7. Consumable Types
INSERT INTO consumable_types (id, name, color) VALUES
('550e8400-e29b-41d4-a716-446655440061', 'Картридж', '#1E293B'),
('550e8400-e29b-41d4-a716-446655440062', 'Бумага', '#0EA5E9'),
('550e8400-e29b-41d4-a716-446655440063', 'Канцелярия', '#F59E0B')
ON CONFLICT (id) DO NOTHING;

-- 8. Specialists
INSERT INTO specialists (id, specialist_name, specialist_login, specialist_password_hash, specialist_role) VALUES
('550e8400-e29b-41d4-a716-446655440101', 'Александр Администраторов', 'Admin', '1234', 'Администратор'),
('550e8400-e29b-41d4-a716-446655440102', 'Иван Петров', 'Spec', '2222', 'Специалист')
ON CONFLICT (id) DO NOTHING;

-- 9. Initiators
INSERT INTO initiators (id, initiator_name, initiator_email, initiator_department) VALUES
('550e8400-e29b-41d4-a716-446655440201', 'Смирнов Алексей', 'a.smirnov@company.com', 'IT Отдел'),
('550e8400-e29b-41d4-a716-446655440202', 'Иванова Мария', 'm.ivanova@company.com', 'Бухгалтерия')
ON CONFLICT (id) DO NOTHING;

-- 10. Requests
INSERT INTO requests (id, request_number, request_theme, request_description, initiator_id, specialist_id, category_id, priority_id, status_id) VALUES
('550e8400-e29b-41d4-a716-446655440301', 'REQ-001', 'Не работает монитор', 'При включении монитор мигает зеленым и гаснет', '550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440101', '550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440011'),
('550e8400-e29b-41d4-a716-446655440302', 'REQ-002', 'Забыли пароль', 'Пользователь забыл пароль от учетной записи Windows', '550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440102', '550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440012')
ON CONFLICT (id) DO NOTHING;

-- 11. Equipment
INSERT INTO equipment (id, equipment_name, equipment_inv_number, equipment_serial_number, type_id, status_id, location_id, created_by_id) VALUES
('550e8400-e29b-41d4-a716-446655440401', 'Ноутбук HP ProBook', 'INV-001', 'SN-123456', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440043', '550e8400-e29b-41d4-a716-446655440054', '550e8400-e29b-41d4-a716-446655440101'),
('550e8400-e29b-41d4-a716-446655440402', 'Монитор Dell 24"', 'INV-002', 'SN-654321', '550e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440041', '550e8400-e29b-41d4-a716-446655440051', '550e8400-e29b-41d4-a716-446655440101')
ON CONFLICT (id) DO NOTHING;

-- 12. Consumables
INSERT INTO consumables (id, consumable_name, consumable_quantity, consumable_unit, consumable_min_stock, type_id, location_id) VALUES
('550e8400-e29b-41d4-a716-446655440501', 'Картридж HP 85A', 10, 'шт', 2, '550e8400-e29b-41d4-a716-446655440061', '550e8400-e29b-41d4-a716-446655440051'),
('550e8400-e29b-41d4-a716-446655440502', 'Бумага A4 SvetoCopy', 50, 'пачка', 10, '550e8400-e29b-41d4-a716-446655440062', '550e8400-e29b-41d4-a716-446655440051')
ON CONFLICT (id) DO NOTHING;