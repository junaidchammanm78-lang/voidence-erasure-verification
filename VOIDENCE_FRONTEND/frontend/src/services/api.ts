import {
  SyntheticRecord,
  DeletionRequest,
  StorageLayer,
  SensitivityLevel,
  DeletionStatus,
  RetrievalProbeResult,
  ResurrectionSimulationResult,
  EvidenceRecord,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export type DataSourceOrigin = 'BACKEND_LIVE';

export function getDataSource(): DataSourceOrigin {
  return 'BACKEND_LIVE';
}

export function subscribeDataSource(cb: (origin: DataSourceOrigin) => void): () => void {
  cb('BACKEND_LIVE');
  return () => undefined;
}

function getCookie(name: string): string | null {
  const match = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (options.method && options.method !== 'GET') {
    const csrf = getCookie('voidence_csrf');
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: response.statusText }));
    const error = new Error(errorData.detail || `HTTP Error ${response.status}`) as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const authApi = {
  register: (payload: {
    full_name: string;
    email?: string;
    phone?: string;
    password: string;
    confirm_password: string;
    accept_terms: boolean;
  }) =>
    request<{ success: boolean; message: string; verification_destination: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email?: string; phone?: string; password: string }) =>
    request<{ success: boolean; message: string; verification_destination: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyOtp: (payload: { email?: string; phone?: string; code: string; purpose: string }) =>
    request<{ user: { id: string; email?: string; phone?: string; full_name: string; role: string } }>(
      '/auth/verify-login-code',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  requestLoginCode: (payload: { email?: string; phone?: string }) =>
    request<{ success: boolean; message: string }>('/auth/request-login-code', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () =>
    request<{ id: string; email?: string; phone?: string; full_name: string; role: string; is_active: boolean }>(
      '/auth/me'
    ),
  logout: () => request<{ success: boolean }>('/auth/logout', { method: 'POST' }),
  requestPasswordReset: (payload: { email?: string; phone?: string }) =>
    request<{ success: boolean; message: string }>('/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  confirmPasswordReset: (payload: {
    email?: string;
    phone?: string;
    code: string;
    password: string;
    confirm_password: string;
  }) =>
    request<{ success: boolean; message: string }>('/auth/password-reset/confirm', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const inventoryApi = {
  list: (params?: { category?: string; sensitivity?: string; search?: string; page?: number }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'ALL') query.append('category', params.category);
    if (params?.sensitivity && params.sensitivity !== 'ALL') query.append('sensitivity', params.sensitivity);
    if (params?.search) query.append('search', params.search);
    if (params?.page) query.append('page', params.page.toString());
    return request<{ items: SyntheticRecord[]; total: number }>(`/inventory/?${query.toString()}`).then((data) => ({
      ...data,
      _source: 'BACKEND_LIVE' as const,
    }));
  },
  get: (recordId: string) => request<SyntheticRecord>(`/inventory/${recordId}`),
  create: (record: {
    record_id: string;
    user_id: string;
    category: string;
    content: string;
    sensitivity_level: SensitivityLevel;
    target_layers: StorageLayer[];
    metadata_payload?: Record<string, unknown>;
  }) =>
    request<SyntheticRecord>('/inventory/', {
      method: 'POST',
      body: JSON.stringify(record),
    }),
};

export const deletionApi = {
  list: (status?: DeletionStatus) =>
    request<{ items: DeletionRequest[]; total: number }>(`/deletion/${status ? `?status=${status}` : ''}`).then((data) => ({
      ...data,
      _source: 'BACKEND_LIVE' as const,
    })),
  create: (recordId: string, notes?: string) =>
    request<DeletionRequest>('/deletion/', {
      method: 'POST',
      body: JSON.stringify({ record_id: recordId, notes }),
    }),
  updateStatus: (requestId: string, newStatus: DeletionStatus, notes?: string) =>
    request<DeletionRequest>(`/deletion/${requestId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus, notes }),
    }),
};

export const storageApi = {
  listLayers: () =>
    request<Array<{ id: string; name: string; tier_type: string; is_active: boolean }>>('/storage/layers'),
  checkHealth: (layerId: string) =>
    request<{ storage_layer: string; status: string; probe_latency_ms: number }>(
      `/storage/layers/${layerId}/health`
    ),
};

export const verificationApi = {
  run: (deletionRequestId: string, recordId: string) =>
    request<any>('/verification/run', {
      method: 'POST',
      body: JSON.stringify({ deletion_request_id: deletionRequestId, record_id: recordId }),
    }).then((data) => ({ ...data, _source: 'BACKEND_LIVE' as const })),
  executeRun: (payload: { deletion_request_id: string; record_id: string }) =>
    request<{ run_id: string }>('/verification/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  listRuns: (status?: string) =>
    request<{ items: any[]; total: number }>(
      `/verification/runs${status ? `?status=${status}` : ''}`
    ).then((data) => ({ ...data, _source: 'BACKEND_LIVE' as const })),
  getRun: (runId: string) => request<any>(`/verification/runs/${runId}`),
  purgeCache: (recordId: string) =>
    request<{ success: boolean; message: string }>(`/verification/cache/purge/${recordId}`, {
      method: 'POST',
    }),
  purgeChroma: (recordId: string) =>
    request<{ success: boolean; message: string }>(`/verification/chroma/purge/${recordId}`, {
      method: 'POST',
    }),
  purgeVector: (recordId: string) =>
    request<{ success: boolean; message: string }>(`/verification/chroma/purge/${recordId}`, {
      method: 'POST',
    }),
  listCollections: () => request<any>('/verification/chroma/collections'),
};

export const retrievalApi = {
  probe: (payload: { record_id: string; deletion_request_id?: string; synthetic_query?: string; similarity_threshold?: number }) =>
    request<RetrievalProbeResult>('/retrieval/probe', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((data) => ({ ...data, _source: 'BACKEND_LIVE' as const })),
  history: () => request<RetrievalProbeResult[]>('/retrieval/history').then((items) => ({
    items,
    _source: 'BACKEND_LIVE' as const,
  })),
};

export const resurrectionApi = {
  simulate: (payload: {
    record_id: string;
    simulation_type: string;
    snapshot_id: string;
    enforce_tombstones: boolean;
  }) =>
    request<ResurrectionSimulationResult>('/resurrection/simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((data) => ({ ...data, _source: 'BACKEND_LIVE' as const })),
  snapshots: () => request<any[]>('/resurrection/snapshots'),
  history: () => request<ResurrectionSimulationResult[]>('/resurrection/history').then((items) => ({
    items,
    _source: 'BACKEND_LIVE' as const,
  })),
};

export const evidenceApi = {
  list: () => request<EvidenceRecord[]>('/evidence/').then((items) => ({
    items,
    total: items.length,
    _source: 'BACKEND_LIVE' as const,
  })),
  get: (evidenceId: string) => request<EvidenceRecord>(`/evidence/${evidenceId}`),
  verify: (evidenceId: string) =>
    request<any>(`/evidence/${evidenceId}/verify`, { method: 'POST' }),
  simulateTamper: (evidenceId: string) =>
    request<{ success: boolean; message: string }>(`/evidence/${evidenceId}/simulate-tamper`, {
      method: 'POST',
    }),
  exportBundle: (evidenceId: string) => request<any>(`/evidence/${evidenceId}/export`),
  export: (evidenceId: string) => request<any>(`/evidence/${evidenceId}/export`),
};

export const analyticsApi = {
  getMetrics: () => request<any>('/analytics/metrics').then((data) => ({
    ...data,
    _source: 'BACKEND_LIVE' as const,
  })),
  exportCsv: () => request<string | any>('/analytics/export/csv'),
};
