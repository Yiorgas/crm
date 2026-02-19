-- Phase 2 Migration: Indexes & Performance Tuning

-- 1. Foreign Key Indexes (Crucial for JOIN performance)
CREATE INDEX IF NOT EXISTS idx_requests_initiator ON requests(initiator_id);
CREATE INDEX IF NOT EXISTS idx_requests_specialist ON requests(specialist_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status_id);
CREATE INDEX IF NOT EXISTS idx_requests_priority ON requests(priority_id);
CREATE INDEX IF NOT EXISTS idx_requests_category ON requests(category_id);

CREATE INDEX IF NOT EXISTS idx_equipment_type ON equipment(type_id);
CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status_id);
CREATE INDEX IF NOT EXISTS idx_equipment_location ON equipment(location_id);
-- Responsible_id is polymorphic (initiator or specialist), so no strict FK constraint possible without redesign
CREATE INDEX IF NOT EXISTS idx_equipment_responsible ON equipment(responsible_id);

CREATE INDEX IF NOT EXISTS idx_consumables_type ON consumables(type_id);
CREATE INDEX IF NOT EXISTS idx_consumables_location ON consumables(location_id);

-- 2. Search Field Indexes
CREATE INDEX IF NOT EXISTS idx_requests_number ON requests(request_number);
CREATE INDEX IF NOT EXISTS idx_equipment_inv_number ON equipment(equipment_inv_number);
CREATE INDEX IF NOT EXISTS idx_equipment_serial ON equipment(equipment_serial_number);
CREATE INDEX IF NOT EXISTS idx_initiators_name ON initiators(initiator_name);
CREATE INDEX IF NOT EXISTS idx_specialists_name ON specialists(specialist_name);
CREATE INDEX IF NOT EXISTS idx_consumables_name ON consumables(consumable_name);

-- 3. Soft Delete Indexes (Partial Index for active records)
-- Improves performance of "all active items" queries significantly
CREATE INDEX IF NOT EXISTS idx_requests_active ON requests(id) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_equipment_active ON equipment(id) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_consumables_active ON consumables(id) WHERE is_deleted = false;

-- 4. Timestamp Indexes (For sorting/filtering by date)
CREATE INDEX IF NOT EXISTS idx_requests_created_at ON requests(request_created_at DESC);
CREATE INDEX IF NOT EXISTS idx_history_timestamp ON history_logs(timestamp DESC);

-- End of Phase 2 Migration
