-- =============================================================================
-- VOIDENCE — Seed Data for Storage Layers & Synthetic Records
-- =============================================================================

-- Seed Storage Locations
INSERT INTO storage_locations (id, name, tier_type, connection_endpoint, is_active)
VALUES
    ('POSTGRES_PRIMARY', 'PostgreSQL Primary DB', 'RELATIONAL', 'postgresql://localhost:5432/voidence_db', TRUE),
    ('CHROMADB_VECTORS', 'ChromaDB Vector Store', 'VECTOR', 'http://localhost:8000/chroma', TRUE),
    ('CACHE_FAST_LOOKUP', 'Simulated Redis Cache', 'CACHE', 'redis://localhost:6379/0', TRUE),
    ('SNAPSHOT_REPLICA', 'Simulated PITR Snapshot', 'REPLICA', 'snapshot://archive/snap-20261114-01', TRUE),
    ('SEARCH_INDEX', 'Simulated Elastic Index', 'SEARCH', 'http://localhost:9200', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Seed Default Test Auditor
INSERT INTO users (id, email, hashed_password, full_name, role, is_active)
VALUES
    ('usr-admin-01', 'auditor@voidence.local', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQmG6W565bo502C0j2T7a', 'Lead Cybersecurity Auditor', 'auditor', TRUE)
ON CONFLICT (id) DO NOTHING;
