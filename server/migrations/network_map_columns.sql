-- Migration for network map
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS category VARCHAR(50);
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS layer VARCHAR(20) DEFAULT 'default';
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS vlan VARCHAR(50);
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS port_count INTEGER DEFAULT 0;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS ports JSONB DEFAULT '{}'::jsonb;

ALTER TABLE network_links ADD COLUMN IF NOT EXISTS from_port_id VARCHAR(50) DEFAULT '1';
ALTER TABLE network_links ADD COLUMN IF NOT EXISTS to_port_id VARCHAR(50) DEFAULT '1';
ALTER TABLE network_links ADD COLUMN IF NOT EXISTS label VARCHAR(100);
ALTER TABLE network_links ADD COLUMN IF NOT EXISTS waypoints JSONB DEFAULT '[]'::jsonb;

-- Migrate existing nodes that don't have category or layer
UPDATE network_nodes SET category = 'network' WHERE category IS NULL;
UPDATE network_nodes SET layer = 'background' WHERE type IN ('wall', 'door', 'window', 'stairs', 'elevator', 'column', 'standart_wall') AND layer = 'default';
