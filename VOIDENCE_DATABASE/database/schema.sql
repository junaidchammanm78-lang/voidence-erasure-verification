-- =============================================================================
-- VOIDENCE — Cross-Layer AI Data Erasure Verification Database Schema
-- Standard: PostgreSQL 14+ / ANSI SQL Compatible
-- =============================================================================

-- 1. Users Table (Auditors and System Operators)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255),
    phone VARCHAR(32),
    normalized_email VARCHAR(255) UNIQUE,
    normalized_phone VARCHAR(32) UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'auditor' NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE NOT NULL,
    phone_verified BOOLEAN DEFAULT FALSE NOT NULL,
    failed_login_attempts INT DEFAULT 0 NOT NULL,
    locked_until TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Storage Locations Table (Monitored Storage Layers)
CREATE TABLE IF NOT EXISTS storage_locations (
    id VARCHAR(50) PRIMARY KEY, -- e.g., 'POSTGRES_PRIMARY', 'CHROMADB_VECTORS'
    name VARCHAR(100) NOT NULL,
    tier_type VARCHAR(50) NOT NULL, -- RELATIONAL, VECTOR, CACHE, REPLICA
    connection_endpoint VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Synthetic Data Records (Isolated Test Artifacts)
CREATE TABLE IF NOT EXISTS data_records (
    record_id VARCHAR(64) PRIMARY KEY, -- e.g., 'SYN-REC-001'
    user_id VARCHAR(64) NOT NULL,
    category VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    sensitivity_level VARCHAR(30) NOT NULL, -- PUBLIC, INTERNAL, CONFIDENTIAL, RESTRICTED
    target_layers JSON NOT NULL, -- Array of target storage layer IDs
    metadata JSON DEFAULT '{}',
    content_hash VARCHAR(64),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
    ,CONSTRAINT uq_data_record_owner_content UNIQUE (user_id, content_hash)
);

-- 4. Deletion Requests Table (Lifecycle Tracking)
CREATE TABLE IF NOT EXISTS deletion_requests (
    request_id VARCHAR(64) PRIMARY KEY, -- e.g., 'DEL-REQ-001'
    record_id VARCHAR(64) NOT NULL,
    requested_by VARCHAR(36) NOT NULL,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status VARCHAR(50) NOT NULL, -- REQUESTED, PROCESSING, CONFIRMED_BY_APP, VERIFICATION_PENDING, VERIFICATION_COMPLETED
    app_confirmed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    idempotency_key VARCHAR(128),
    CONSTRAINT fk_deletion_record FOREIGN KEY (record_id) REFERENCES data_records (record_id) ON DELETE CASCADE,
    CONSTRAINT fk_deletion_user FOREIGN KEY (requested_by) REFERENCES users (id),
    CONSTRAINT uq_deletion_owner_idempotency UNIQUE (record_id, requested_by, idempotency_key)
);

-- 5. Verification Codes (HMAC-hashed one-time codes)
CREATE TABLE IF NOT EXISTS verification_codes (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    code_hash VARCHAR(64) NOT NULL,
    purpose VARCHAR(50) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    consumed_at TIMESTAMP WITH TIME ZONE,
    attempts INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_verification_code_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- 6. Server-side Sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    session_hash VARCHAR(64) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- 5. Verification Runs (Multi-Layer Audit Execution Sessions)
CREATE TABLE IF NOT EXISTS verification_runs (
    run_id VARCHAR(64) PRIMARY KEY,
    deletion_request_id VARCHAR(64) NOT NULL,
    record_id VARCHAR(64) NOT NULL,
    triggered_by VARCHAR(36) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    overall_status VARCHAR(50) NOT NULL, -- VERIFIED, RESIDUAL_FOUND, INCONCLUSIVE, etc.
    total_layers_probed INT DEFAULT 0,
    CONSTRAINT fk_run_deletion_request FOREIGN KEY (deletion_request_id) REFERENCES deletion_requests (request_id) ON DELETE CASCADE,
    CONSTRAINT fk_run_record FOREIGN KEY (record_id) REFERENCES data_records (record_id) ON DELETE CASCADE
);

-- 6. Verification Results (Layer-Specific Findings)
CREATE TABLE IF NOT EXISTS verification_results (
    result_id VARCHAR(64) PRIMARY KEY,
    run_id VARCHAR(64) NOT NULL,
    storage_layer VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL, -- VERIFIED, RESIDUAL_FOUND, INCONCLUSIVE, NOT_TESTED, NOT_FOUND_IN_TESTED_LAYER
    query_latency_ms INT NOT NULL,
    raw_response JSON NOT NULL,
    finding_explanation TEXT NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_result_run FOREIGN KEY (run_id) REFERENCES verification_runs (run_id) ON DELETE CASCADE,
    CONSTRAINT fk_result_layer FOREIGN KEY (storage_layer) REFERENCES storage_locations (id)
);

-- 7. Evidence Records (Cryptographically Hashed Non-Repudiation Manifests)
CREATE TABLE IF NOT EXISTS evidence_records (
    evidence_id VARCHAR(64) PRIMARY KEY,
    verification_run_id VARCHAR(64) UNIQUE NOT NULL,
    deletion_request_id VARCHAR(64) NOT NULL,
    record_id VARCHAR(64) NOT NULL,
    overall_status VARCHAR(50) NOT NULL,
    sha256_hash VARCHAR(64) NOT NULL,
    canonical_payload JSON NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_evidence_run FOREIGN KEY (verification_run_id) REFERENCES verification_runs (run_id) ON DELETE CASCADE
);

-- 8. Audit Events (Tamper-Resistant Operational Log)
CREATE TABLE IF NOT EXISTS audit_events (
    event_id VARCHAR(64) PRIMARY KEY,
    actor_id VARCHAR(36),
    event_type VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id VARCHAR(64) NOT NULL,
    action_details JSON NOT NULL,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes for Fast Audit Retrieval
CREATE INDEX IF NOT EXISTS idx_records_user ON data_records (user_id);
CREATE INDEX IF NOT EXISTS idx_deletion_record ON deletion_requests (record_id);
CREATE INDEX IF NOT EXISTS idx_verification_request ON verification_runs (deletion_request_id);
CREATE INDEX IF NOT EXISTS idx_results_run ON verification_results (run_id);
CREATE INDEX IF NOT EXISTS idx_evidence_hash ON evidence_records (sha256_hash);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_events (created_at DESC);
