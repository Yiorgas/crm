-- PostgreSQL Database Schema for Volmax CRM

-- 0. Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Enums
CREATE TYPE maintenance_status AS ENUM ('Scheduled', 'InProgress', 'Completed', 'Overdue');
CREATE TYPE recurrence_type AS ENUM ('None', 'Daily', 'Weekly', 'Monthly', 'Yearly');
CREATE TYPE notification_type AS ENUM ('info', 'success', 'warning', 'error');
CREATE TYPE specialist_role AS ENUM ('Специалист', 'Администратор', 'Руководитель', 'Гость');
CREATE TYPE specialist_status AS ENUM ('Активен', 'Заблокирован');
CREATE TYPE consumable_status_enum AS ENUM ('В наличии', 'Мало', 'Отсутствует', 'Архивирован');
CREATE TYPE history_target_type AS ENUM ('equipment', 'consumable');
CREATE TYPE linked_entity_type AS ENUM ('request', 'equipment');
CREATE TYPE network_link_type AS ENUM ('copper', 'fiber');

-- 2. Directory Tables (Lookups)
CREATE TABLE request_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE request_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE request_priorities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE equipment_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE equipment_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE consumable_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE consumable_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE instruction_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE instruction_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

CREATE TABLE maintenance_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20)
);

-- 3. Core Tables

CREATE TABLE initiators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    initiator_name VARCHAR(100) NOT NULL,
    initiator_email VARCHAR(100),
    initiator_phone VARCHAR(50),
    initiator_department VARCHAR(100),
    initiator_position VARCHAR(100),
    initiator_city VARCHAR(100),
    initiator_location VARCHAR(100),
    is_archived BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    initiator_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Partial unique index for AD sync UPSERT (only active initiators)
CREATE UNIQUE INDEX IF NOT EXISTS idx_initiators_email_active
    ON initiators (initiator_email) WHERE is_deleted = false;

CREATE TABLE specialists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    specialist_name VARCHAR(100) NOT NULL,
    specialist_email VARCHAR(100),
    specialist_login VARCHAR(50) UNIQUE NOT NULL,
    specialist_phone VARCHAR(50),
    specialist_password_hash VARCHAR(255) NOT NULL,
    specialist_avatar_url VARCHAR(255),
    specialist_position VARCHAR(100),
    specialist_role specialist_role DEFAULT 'Специалист',
    specialist_status specialist_status DEFAULT 'Активен',
    specialist_last_login_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    specialist_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_number VARCHAR(20) UNIQUE NOT NULL,
    request_theme VARCHAR(255) NOT NULL,
    request_description TEXT,
    initiator_id UUID REFERENCES initiators(id),
    specialist_id UUID REFERENCES specialists(id),
    category_id UUID REFERENCES request_categories(id),
    priority_id UUID REFERENCES request_priorities(id),
    status_id UUID REFERENCES request_statuses(id),
    request_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    request_closed_at TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    request_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE equipment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_name VARCHAR(255) NOT NULL,
    equipment_inv_number VARCHAR(50) UNIQUE,
    equipment_serial_number VARCHAR(100),
    type_id UUID REFERENCES equipment_types(id),
    status_id UUID REFERENCES equipment_statuses(id),
    location_id UUID REFERENCES locations(id),
    responsible_id UUID, -- Can be specialist or initiator, so no hard FK here or use polymorphic approach
    equipment_added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES specialists(id),
    is_deleted BOOLEAN DEFAULT FALSE,
    equipment_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consumables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consumable_name VARCHAR(255) NOT NULL,
    consumable_quantity INTEGER DEFAULT 0,
    consumable_unit VARCHAR(20),
    consumable_min_stock INTEGER DEFAULT 0,
    consumable_status consumable_status_enum DEFAULT 'В наличии',
    type_id UUID REFERENCES consumable_types(id),
    location_id UUID REFERENCES locations(id),
    consumable_last_update_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE maintenance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    equipment_id UUID REFERENCES equipment(id),
    specialist_id UUID REFERENCES specialists(id),
    category_id UUID REFERENCES maintenance_categories(id),
    status maintenance_status DEFAULT 'Scheduled',
    scheduled_date DATE NOT NULL,
    completion_date DATE,
    recurrence_type recurrence_type DEFAULT 'None',
    recurrence_interval INTEGER DEFAULT 1,
    recurrence_end_date DATE,
    original_task_id UUID, -- Self-reference for exceptions in a series if needed
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    message TEXT,
    type notification_type DEFAULT 'info',
    specialist_id UUID REFERENCES specialists(id),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    link VARCHAR(255)
);

CREATE TABLE request_consumables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES requests(id) ON DELETE CASCADE,
    consumable_id UUID REFERENCES consumables(id),
    quantity_used INTEGER NOT NULL
);

CREATE TABLE history_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_id UUID NOT NULL,
    target_type history_target_type NOT NULL,
    specialist_id UUID REFERENCES specialists(id),
    action VARCHAR(255) NOT NULL,
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    linked_entity_id UUID,
    linked_entity_type linked_entity_type
);

CREATE TABLE request_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES requests(id) ON DELETE CASCADE,
    attachment_url VARCHAR(255) NOT NULL,
    attachment_filename VARCHAR(255),
    attachment_uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE instructions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    instruction_title VARCHAR(255) NOT NULL,
    instruction_content TEXT,
    category_id UUID REFERENCES instruction_categories(id),
    author_id UUID REFERENCES specialists(id),
    status_id UUID REFERENCES instruction_statuses(id),
    instruction_version VARCHAR(20),
    instruction_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE instruction_screenshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    instruction_id UUID REFERENCES instructions(id) ON DELETE CASCADE,
    screenshot_url VARCHAR(255) NOT NULL,
    screenshot_order INTEGER DEFAULT 0
);

-- 4. Network Map Tables

CREATE TABLE network_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(50) NOT NULL,
    x INTEGER NOT NULL,
    y INTEGER NOT NULL,
    width INTEGER,
    height INTEGER,
    label VARCHAR(100),
    color VARCHAR(20),
    rotation INTEGER DEFAULT 0,
    ip VARCHAR(15),
    equipment_id UUID REFERENCES equipment(id),
    category VARCHAR(50),
    layer VARCHAR(20) DEFAULT 'default',
    vlan VARCHAR(50),
    port_count INTEGER DEFAULT 0,
    ports JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE network_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fromNodeId UUID REFERENCES network_nodes(id) ON DELETE CASCADE,
    toNodeId UUID REFERENCES network_nodes(id) ON DELETE CASCADE,
    type network_link_type DEFAULT 'copper',
    color VARCHAR(20),
    from_port_id VARCHAR(50) DEFAULT '1',
    to_port_id VARCHAR(50) DEFAULT '1',
    label VARCHAR(100),
    waypoints JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE network_walls (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    x1 INTEGER NOT NULL,
    y1 INTEGER NOT NULL,
    x2 INTEGER NOT NULL,
    y2 INTEGER NOT NULL,
    width INTEGER DEFAULT 2,
    color VARCHAR(20)
);

-- 5. System Settings Table
CREATE TABLE system_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    settings JSONB NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
