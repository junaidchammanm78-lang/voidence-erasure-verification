import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, AlertTriangle, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import { StatusBadge, DataSourceBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { ResurrectionSimulationResult } from '../types';
import { inventoryApi, resurrectionApi, DataSourceOrigin } from '../services/api';

export const ResurrectionPage: React.FC = () => {
  const { toast } = useToast();
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [simulationType, setSimulationType] = useState<'SNAPSHOT_RESTORE' | 'REPLICA_SYNC' | 'INDEX_REBUILD'>('SNAPSHOT_RESTORE');
  const [snapshotId, setSnapshotId] = useState('snap-20261114-01');
  const [enforceTombstones, setEnforceTombstones] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [latestResult, setLatestResult] = useState<ResurrectionSimulationResult | null>(null);
  const [recordsList, setRecordsList] = useState<{ id: string; category: string }[]>([]);
  const [history, setHistory] = useState<ResurrectionSimulationResult[]>([]);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>('BACKEND_LIVE');

  useEffect(() => {
    inventoryApi.list().then((res) => {
      setRecordsList(res.items.map((r) => ({ id: r.record_id, category: r.category })));
      setDataSource(res._source);
    });
    resurrectionApi.history().then((res) => {
      setHistory(res.items);
      setDataSource(res._source);
    });
  }, []);

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    setLatestResult(null);
    try {
      const simResult = await resurrectionApi.simulate({
        record_id: selectedRecordId,
        simulation_type: simulationType,
        snapshot_id: simulationType === 'SNAPSHOT_RESTORE' ? snapshotId : 'N/A',
        enforce_tombstones: enforceTombstones,
      });
      if (simResult._source) setDataSource(simResult._source);
      setLatestResult(simResult);
      setHistory((prev) => [simResult, ...prev]);

      if (simResult.resurrected) {
        toast('warning', 'Resurrection Detected', `Record ${selectedRecordId} silently reappeared upon restore.`);
      } else {
        toast('success', 'Tombstone Enforced', 'Resurrection successfully blocked by tombstone ledger.');
      }
    } catch (err: any) {
      toast('error', 'Simulation Error', err.message || 'Could not execute resurrection simulation.');
    } finally {
      setIsSimulating(false);
    }
  };

  const columns: DataTableColumn<ResurrectionSimulationResult>[] = [
    {
      key: 'id',
      header: 'Simulation ID',
      render: (r) => <span className="font-mono font-medium text-void-white">{r.simulation_id}</span>,
    },
    {
      key: 'record',
      header: 'Record',
      render: (r) => <span className="font-mono text-void-silver">{r.record_id}</span>,
    },
    {
      key: 'scenario',
      header: 'Scenario',
      render: (r) => <span className="font-mono text-void-text">{r.simulation_type}</span>,
    },
    {
      key: 'tombstones',
      header: 'Tombstones',
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
            r.enforce_tombstones
              ? 'border-emerald-500/30 text-emerald-400 bg-emerald-950/15'
              : 'border-void-border text-void-muted bg-void-card'
          }`}
        >
          {r.enforce_tombstones ? 'ENFORCED' : 'OFF'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.verification_status} />,
    },
    {
      key: 'explanation',
      header: 'Explanation',
      align: 'right',
      render: (r) => (
        <span className="font-sans text-void-subtext inline-block max-w-xs truncate" title={r.finding_explanation}>
          {r.finding_explanation}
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
              Resurrection Detector
            </h1>
            <DataSourceBadge source={dataSource} />
          </div>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Module 6 &bull; Controlled simulation of PITR snapshot restores, replica lag &amp; index rebuilds.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          loading={isSimulating}
          icon={<RotateCcw className="w-3.5 h-3.5" />}
          onClick={handleRunSimulation}
        >
          {isSimulating ? 'Simulating Restoration...' : 'Run Resurrection Simulation'}
        </Button>
      </div>

      {/* Non-Destructive Safety Notice */}
      <div className="p-4 rounded-xl bg-void-card border border-void-border surface-hairline space-y-1 text-xs">
        <div className="flex items-center space-x-2 font-mono text-void-warning font-semibold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>CONTROLLED NON-DESTRUCTIVE SIMULATION</span>
        </div>
        <p className="font-sans text-void-subtext leading-relaxed">
          Simulations execute inside an isolated staging buffer. Host filesystems, production replicas, and external snapshots are never modified.
        </p>
      </div>

      {/* Configuration */}
      <Card title="Resurrection Simulation Parameters">
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  : [{ id: 'SYN-REC-004', category: 'Financial Advisory Prompt' }]
                ).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} ({r.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-void-subtext mb-1.5">Simulation Scenario</label>
              <select
                value={simulationType}
                onChange={(e) => setSimulationType(e.target.value as any)}
                className="w-full bg-void-secondary border border-void-border rounded-md px-3 py-2 font-mono text-void-text focus:outline-none focus:border-void-silver"
              >
                <option value="SNAPSHOT_RESTORE">Point-in-Time Snapshot Restore (PITR)</option>
                <option value="REPLICA_SYNC">Read Replica Re-synchronization</option>
                <option value="INDEX_REBUILD">Vector Index Rebuild from WAL</option>
              </select>
            </div>

            {simulationType === 'SNAPSHOT_RESTORE' ? (
              <div>
                <label className="block font-mono text-void-subtext mb-1.5">Snapshot Point</label>
                <select
                  value={snapshotId}
                  onChange={(e) => setSnapshotId(e.target.value)}
                  className="w-full bg-void-secondary border border-void-border rounded-md px-3 py-2 font-mono text-void-text focus:outline-none focus:border-void-silver"
                >
                  <option value="snap-20261114-01">snap-20261114-01 (Daily Backup)</option>
                  <option value="snap-20261110-01">snap-20261110-01 (Pre-Maintenance)</option>
                </select>
              </div>
            ) : (
              <div className="flex items-center font-mono text-void-muted pt-5">
                Scenario models dynamic replica/WAL delta.
              </div>
            )}
          </div>

          {/* Interactive Tombstone Ledger Filter Switch */}
          <div className="p-4 rounded-lg bg-void-secondary border border-void-border flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="font-display text-sm font-semibold text-void-white flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Enforce Immutable Tombstone Ledger Filter</span>
              </div>
              <p className="font-sans text-xs text-void-subtext">
                When enabled, snapshot mounts cross-reference deletion signatures and suppress resurrected records.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={enforceTombstones}
              onClick={() => setEnforceTombstones(!enforceTombstones)}
              className={`w-12 h-6 rounded-full p-1 transition-colors flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-void-silver ${
                enforceTombstones ? 'bg-emerald-600 justify-end' : 'bg-void-card border border-void-border justify-start'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                className="w-4 h-4 rounded-full bg-void-white block"
              />
            </button>
          </div>
        </div>
      </Card>

      {/* Latest Result */}
      {latestResult && (
        <Card
          title={`Simulation Outcome: ${latestResult.simulation_id}`}
          subtitle={`Latency: ${latestResult.simulation_latency_ms}ms`}
          headerAction={<StatusBadge status={latestResult.verification_status} />}
        >
          <div className="text-xs">
            {latestResult.resurrected ? (
              <div className="p-4 rounded-lg bg-rose-950/20 border border-rose-500/40 text-rose-400 space-y-1.5">
                <div className="flex items-center space-x-2 font-mono font-medium">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>DATA RESURRECTION VULNERABILITY CONFIRMED</span>
                </div>
                <p className="font-sans text-void-subtext leading-relaxed">{latestResult.finding_explanation}</p>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/40 text-emerald-400 space-y-1.5">
                <div className="flex items-center space-x-2 font-mono font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>RESURRECTION BLOCKED: Tombstone ledger maintained erasure state.</span>
                </div>
                <p className="font-sans text-void-subtext leading-relaxed">{latestResult.finding_explanation}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* History */}
      <Card title={`Resurrection Audit Ledger (${history.length})`}>
        <DataTable columns={columns} data={history} rowKey={(r) => r.simulation_id} />
      </Card>
    </div>
  );
};
