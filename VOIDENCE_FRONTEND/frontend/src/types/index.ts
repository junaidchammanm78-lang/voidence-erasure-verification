export type VerificationStatus =
  | 'VERIFIED'
  | 'RESIDUAL_FOUND'
  | 'INCONCLUSIVE'
  | 'NOT_TESTED'
  | 'NOT_FOUND_IN_TESTED_LAYER';

export type StorageLayer =
  | 'POSTGRES_PRIMARY'
  | 'CHROMADB_VECTORS'
  | 'CACHE_FAST_LOOKUP'
  | 'SNAPSHOT_REPLICA'
  | 'SEARCH_INDEX';

export type SensitivityLevel = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';

export type DeletionStatus =
  | 'REQUESTED'
  | 'PROCESSING'
  | 'CONFIRMED_BY_APP'
  | 'VERIFICATION_PENDING'
  | 'VERIFICATION_COMPLETED'
  | 'VERIFICATION_FAILED';

export interface SyntheticRecord {
  record_id: string;
  user_id: string;
  category: string;
  content: string;
  sensitivity_level: SensitivityLevel;
  target_layers: StorageLayer[];
  created_at: string;
  metadata?: Record<string, unknown>;
  metadata_payload?: Record<string, unknown>;
  is_active?: boolean;
  status?: 'ACTIVE' | 'DELETED' | 'PURGED';
}

export interface DeletionRequest {
  request_id: string;
  record_id: string;
  user_id?: string;
  requested_by?: string;
  requested_at: string;
  status: DeletionStatus;
  target_layers?: StorageLayer[];
  confirmed_at?: string;
  app_confirmed_at?: string;
  verification_status?: VerificationStatus;
  notes?: string;
}

export interface LayerVerificationFinding {
  layer: StorageLayer;
  status: VerificationStatus;
  timestamp: string;
  details: string;
  query_latency_ms: number;
}

export interface EvidenceRecord {
  evidence_id: string;
  verification_run_id: string;
  deletion_request_id: string;
  record_id: string;
  overall_status: VerificationStatus;
  sha256_hash: string;
  canonical_payload: Record<string, unknown>;
  generated_at: string;
}

export interface RetrievalProbeResult {
  retrieval_test_id: string;
  deletion_request_id: string;
  record_id: string;
  query_prompt: string;
  verification_status: VerificationStatus | string;
  is_retrievable: boolean;
  leaked_sources: string[];
  leaked_payload_preview?: string | null;
  semantic_similarity: number;
  retrieval_latency_ms: number;
  explanation: string;
}

export interface ResurrectionSimulationResult {
  simulation_id: string;
  record_id: string;
  simulation_type: 'SNAPSHOT_RESTORE' | 'REPLICA_SYNC' | 'INDEX_REBUILD' | string;
  snapshot_id: string;
  enforce_tombstones: boolean;
  resurrected: boolean;
  verification_status: VerificationStatus | string;
  simulation_latency_ms: number;
  finding_explanation: string;
  timestamp: string;
}
