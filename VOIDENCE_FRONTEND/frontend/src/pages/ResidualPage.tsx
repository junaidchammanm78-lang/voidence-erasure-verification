import React, { useState, useEffect } from 'react';
import { ScanEye, Play, Database, Cpu, HardDrive, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge, DataSourceBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { verificationApi, inventoryApi, DataSourceOrigin } from '../services/api';

export const ResidualPage: React.FC = () => {
  const { toast } = useToast();
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [associatedDeletionId] = useState('DEL-REQ-001');
  const [isProbing, setIsProbing] = useState(false);
  const [runData, setRunData] = useState<any | null>(null);
  const [recordsList, setRecordsList] = useState<{ id: string; category: string }[]>([]);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>('BACKEND_LIVE');

  useEffect(() => {
    inventoryApi.list().then((res) => {
      setRecordsList(res.items.map((r) => ({ id: r.record_id, category: r.category })));
      setDataSource(res._source);
    });
  }, []);

  const handleRunAudit = async () => {
    setIsProbing(true);
    try {
      const res = await verificationApi.run(associatedDeletionId, selectedRecordId);
      setRunData(res);
      if (res._source) setDataSource(res._source);
      if (res.overall_status === 'RESIDUAL_FOUND') {
        toast('warning', 'Residual Discovered', `Cross-layer audit detected residual data for ${selectedRecordId}.`);
      } else {
        toast('success', 'Verification Complete', `All probed layers confirmed clean for ${selectedRecordId}.`);
      }
    } catch (err: any) {
      toast('error', 'Probe Failed', err.message);
    } finally {
      setIsProbing(false);
    }
  };

  const handleRemediateCache = async () => {
    try {
      await verificationApi.purgeCache(selectedRecordId);
      toast('info', 'Cache Purged', `Evicted cache entry for ${selectedRecordId}. Re-running audit...`);
      handleRunAudit();
    } catch (err: any) {
      toast('error', 'Remediation Error', err.message);
    }
  };

  const handleRemediateVector = async () => {
    try {
      await verificationApi.purgeVector(selectedRecordId);
      toast('info', 'Vector Unlinked', `Purged vector embedding for ${selectedRecordId} from ChromaDB. Re-running audit...`);
      handleRunAudit();
    } catch (err: any) {
      toast('error', 'Vector Purge Error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-void-white tracking-tight">
              Residual Data Detection
            </h1>
            <DataSourceBadge source={dataSource} />
          </div>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Module 3 &amp; 4 &bull; Controlled cross-layer probing for orphaned records in SQL, ChromaDB vectors, and caches.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          loading={isProbing}
          icon={<Play className="w-3.5 h-3.5" />}
          onClick={handleRunAudit}
        >
          {isProbing ? 'Probing Storage Layers...' : 'Execute Residual Probe'}
        </Button>
      </div>

      {/* Probe Configuration */}
      <Card title="Audit Probe Target Configuration">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-mono text-void-subtext mb-1.5">
              Select Synthetic Record
            </label>
            <select
              value={selectedRecordId}
              onChange={(e) => {
                setSelectedRecordId(e.target.value);
                setRunData(null);
              }}
              className="w-full bg-void-secondary border border-void-border rounded-md px-3 py-2 text-xs font-mono text-void-text focus:outline-none focus:border-void-silver"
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

          <div className="p-3 rounded-lg bg-void-secondary border border-void-border text-xs font-mono">
            <span className="text-[10px] text-void-muted uppercase">Associated Deletion Request</span>
            <div className="text-void-white font-medium mt-0.5">{associatedDeletionId}</div>
          </div>

          <div className="p-3 rounded-lg bg-void-secondary border border-void-border text-xs font-mono">
            <span className="text-[10px] text-void-muted uppercase">Overall Probe Outcome</span>
            <div className="mt-1">
              {runData ? (
                <StatusBadge status={runData.overall_status} />
              ) : (
                <span className="text-void-muted">Awaiting Probe Execution</span>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Findings */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-semibold text-lg text-void-white">Layer Inspection Findings</h2>
          {runData?.overall_status === 'RESIDUAL_FOUND' && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<Cpu className="w-3.5 h-3.5 text-rose-400" />}
                onClick={handleRemediateVector}
              >
                Purge Vector &amp; Re-Probe
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
                onClick={handleRemediateCache}
              >
                Evict Cache &amp; Re-Probe
              </Button>
            </div>
          )}
        </div>

        {!runData ? (
          <Card>
            <EmptyState
              icon={<ScanEye className="w-5 h-5" />}
              title="Ready for Cross-Layer Interrogation"
              description='Select a synthetic record above and click "Execute Residual Probe" to query relational, cache, and vector layers in real time.'
              action={
                <Button variant="primary" size="sm" onClick={handleRunAudit} loading={isProbing}>
                  Execute Residual Probe
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {runData.results?.map((f: any) => (
              <div
                key={f.storage_layer}
                className={`p-5 rounded-xl bg-void-card border surface-hairline transition-colors ${
                  f.status === 'RESIDUAL_FOUND' ? 'border-rose-500/45' : 'border-void-border'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-void-border/60 gap-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-lg bg-void-surface border border-void-border flex items-center justify-center shrink-0">
                      {f.storage_layer === 'CHROMADB_VECTORS' ? (
                        <Cpu className="w-4 h-4 text-rose-400" />
                      ) : f.storage_layer === 'CACHE_FAST_LOOKUP' ? (
                        <HardDrive className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Database className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-display font-semibold text-sm text-void-white">
                        {f.storage_layer.replace(/_/g, ' ')}
                      </div>
                      <div className="text-[11px] font-mono text-void-muted">
                        Latency: {f.query_latency_ms}ms
                      </div>
                    </div>
                  </div>

                  <StatusBadge status={f.status} />
                </div>

                <div className="pt-3.5 space-y-2.5 text-xs">
                  <div className="font-sans text-void-subtext leading-relaxed">
                    <span className="font-mono text-void-silver font-medium">Finding: </span>
                    {f.finding_explanation}
                  </div>

                  {f.raw_response && (
                    <div className="p-3 rounded-lg bg-void-secondary border border-void-border text-[11px] font-mono text-void-muted overflow-x-auto">
                      <span className="text-void-silver block mb-1">Diagnostic Raw Response:</span>
                      <pre className="text-void-subtext">{JSON.stringify(f.raw_response, null, 2)}</pre>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
