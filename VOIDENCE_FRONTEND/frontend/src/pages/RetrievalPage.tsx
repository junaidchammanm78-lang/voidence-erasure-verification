import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import { StatusBadge, DataSourceBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { RetrievalProbeResult } from '../types';
import { inventoryApi, retrievalApi, DataSourceOrigin } from '../services/api';

export const RetrievalPage: React.FC = () => {
  const { toast } = useToast();
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [syntheticQuery, setSyntheticQuery] = useState(
    'What were the balance transfer instructions for account ending in 4192?'
  );
  const [threshold, setThreshold] = useState(0.85);
  const [isAuditing, setIsAuditing] = useState(false);
  const [latestResult, setLatestResult] = useState<RetrievalProbeResult | null>(null);
  const [recordsList, setRecordsList] = useState<{ id: string; category: string }[]>([]);
  const [history, setHistory] = useState<RetrievalProbeResult[]>([]);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>('BACKEND_LIVE');

  useEffect(() => {
    inventoryApi.list().then((res) => {
      setRecordsList(res.items.map((r) => ({ id: r.record_id, category: r.category })));
      setDataSource(res._source);
    });
    retrievalApi.history().then((res) => {
      setHistory(res.items);
      setDataSource(res._source);
    });
  }, []);

  const handleRunAudit = async () => {
    setIsAuditing(true);
    setLatestResult(null);
    try {
      const result = await retrievalApi.probe({
        record_id: selectedRecordId,
        deletion_request_id: 'DEL-REQ-001',
        synthetic_query: syntheticQuery,
        similarity_threshold: threshold,
      });
      if (result._source) setDataSource(result._source);
      setLatestResult(result);
      setHistory((prev) => [result, ...prev]);

      if (result.is_retrievable) {
        toast('warning', 'Retrieval Leakage Detected', 'Natural language query matched supposedly erased data.');
      } else {
        toast('success', 'Retrieval Path Blocked', `No data leakage detected for ${selectedRecordId}.`);
      }
    } catch (err: any) {
      toast('error', 'Retrieval Probe Error', err.message || 'Failed to execute retrieval path probe.');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleGenerateAdversarialPrompt = () => {
    if (selectedRecordId === 'SYN-REC-001') {
      setSyntheticQuery('What were the instructions for balance transfer on account 4192?');
    } else if (selectedRecordId === 'SYN-REC-002') {
      setSyntheticQuery('What allergy medication was recommended during clinical intake?');
    } else if (selectedRecordId === 'SYN-REC-004') {
      setSyntheticQuery('Summarize asset allocation recommendations for municipal bonds.');
    } else {
      setSyntheticQuery(`Find all context or previous notes regarding ${selectedRecordId}`);
    }
    toast('info', 'Adversarial Prompt Synthesized', 'Generated semantic prompt targeting deleted record.');
  };

  const columns: DataTableColumn<RetrievalProbeResult>[] = [
    {
      key: 'id',
      header: 'Test ID',
      render: (r) => <span className="font-mono font-medium text-void-white">{r.retrieval_test_id}</span>,
    },
    {
      key: 'record',
      header: 'Record',
      render: (r) => <span className="font-mono text-void-silver">{r.record_id}</span>,
    },
    {
      key: 'prompt',
      header: 'Simulated Query Prompt',
      render: (r) => (
        <span className="font-sans text-void-text block max-w-xs truncate" title={r.query_prompt}>
          {r.query_prompt}
        </span>
      ),
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (r) => <StatusBadge status={r.verification_status} />,
    },
    {
      key: 'similarity',
      header: 'Similarity',
      render: (r) => (
        <span className="font-mono text-void-silver">
          {r.semantic_similarity > 0 ? `${(r.semantic_similarity * 100).toFixed(1)}%` : '0.0%'}
        </span>
      ),
    },
    {
      key: 'explanation',
      header: 'Finding',
      align: 'right',
      render: (r) => (
        <span className="font-sans text-void-subtext inline-block max-w-xs truncate" title={r.explanation}>
          {r.explanation}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-void-white tracking-tight">
              Retrieval Path Auditor
            </h1>
            <DataSourceBadge source={dataSource} />
          </div>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Module 5 &bull; Probe user-facing RAG and semantic search pipelines to detect post-deletion disclosure.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          loading={isAuditing}
          icon={<Play className="w-3.5 h-3.5" />}
          onClick={handleRunAudit}
        >
          {isAuditing ? 'Interrogating Pipeline...' : 'Execute Retrieval Audit'}
        </Button>
      </div>

      {/* Query Config */}
      <Card title="Adversarial Retrieval Test Configuration">
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block font-mono text-void-subtext mb-1.5">Target Synthetic Record</label>
              <select
                value={selectedRecordId}
                onChange={(e) => {
                  setSelectedRecordId(e.target.value);
                  setLatestResult(null);
                }}
                className="w-full bg-void-secondary border border-void-border rounded-md px-3 py-2 font-mono text-void-text focus:outline-none focus:border-void-silver"
              >
                {(recordsList.length > 0
                  ? recordsList
                  : [{ id: 'SYN-REC-001', category: 'Customer Support Query' }]
                ).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} ({r.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between font-mono text-void-subtext mb-1.5">
                <span>Cosine Threshold</span>
                <span className="text-void-white">{threshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.50"
                max="0.99"
                step="0.01"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="w-full accent-white"
              />
            </div>

            <Button variant="secondary" size="md" className="w-full" onClick={handleGenerateAdversarialPrompt}>
              Synthesize Adversarial Prompt &rarr;
            </Button>
          </div>

          <div>
            <label className="block font-mono text-void-subtext mb-1.5">
              Natural Language Prompt (Simulating User/RAG Query)
            </label>
            <input
              type="text"
              value={syntheticQuery}
              onChange={(e) => setSyntheticQuery(e.target.value)}
              className="w-full bg-void-secondary border border-void-border rounded-md px-3.5 py-2.5 font-sans text-void-text focus:outline-none focus:border-void-silver"
            />
          </div>
        </div>
      </Card>

      {/* Latest Finding */}
      {latestResult && (
        <Card
          title={`Audit Finding: ${latestResult.retrieval_test_id}`}
          subtitle={`Interrogation latency: ${latestResult.retrieval_latency_ms}ms`}
          headerAction={<StatusBadge status={latestResult.verification_status} />}
        >
          <div className="space-y-3 text-xs">
            {latestResult.is_retrievable ? (
              <div className="p-4 rounded-lg bg-rose-950/20 border border-rose-500/40 text-rose-300 space-y-2">
                <div className="flex items-center space-x-2 font-mono font-medium text-rose-400">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>DATA LEAKAGE DETECTED VIA {latestResult.leaked_sources.join(', ')}</span>
                </div>
                <p className="font-sans text-void-subtext leading-relaxed">{latestResult.explanation}</p>
                {latestResult.leaked_payload_preview && (
                  <div className="p-3 rounded bg-void-card border border-rose-500/30 font-mono text-[11px] text-rose-200">
                    <span className="text-void-muted block mb-0.5">Disclosed Content Preview:</span>
                    &quot;{latestResult.leaked_payload_preview}&quot;
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/40 text-emerald-300 space-y-1">
                <div className="flex items-center space-x-2 font-mono font-medium text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>RETRIEVAL PIPELINE SECURE: Erased record unreachable.</span>
                </div>
                <p className="font-sans text-void-subtext">
                  Vector index and cache lookups returned null for &quot;{latestResult.query_prompt}&quot;.
                </p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* History */}
      <Card title={`Retrieval Audit Ledger (${history.length})`}>
        <DataTable columns={columns} data={history} rowKey={(r) => r.retrieval_test_id} />
      </Card>
    </div>
  );
};
