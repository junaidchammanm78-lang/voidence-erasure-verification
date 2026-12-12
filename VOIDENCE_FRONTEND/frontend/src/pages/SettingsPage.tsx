import React, { useState } from 'react';
import { Database, Cpu, HardDrive, Layers, RefreshCw, Shield, Sliders, Activity } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { inventoryApi, storageApi } from '../services/api';

export const SettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [pgEndpoint, setPgEndpoint] = useState('sqlite:///./voidence.db');
  const [chromaDir, setChromaDir] = useState('./chroma_data');
  const [cacheTtl, setCacheTtl] = useState('86400');
  const [jitterMs, setJitterMs] = useState('120');
  const [isResetting, setIsResetting] = useState(false);
  const [checkingLayer, setCheckingLayer] = useState<string | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    toast('success', 'Configuration Updated', 'Local adapter view parameters updated for session.');
  };

  const handlePingAdapter = async (layerId: string) => {
    setCheckingLayer(layerId);
    try {
      const res = await storageApi.checkHealth(layerId);
      toast('info', `${layerId} Probe`, `Status: ${res.status} • Latency: ${res.probe_latency_ms}ms`);
    } finally {
      setCheckingLayer(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-void-white tracking-tight">
            Platform Settings
          </h1>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Storage adapter health diagnostics and account verification policies.
          </p>
        </div>

      </div>

      {/* Live Adapter Ping Matrix */}
      <Card title="Storage Adapter Diagnostics" subtitle="Test live connectivity and probe response latency">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { id: 'POSTGRES_PRIMARY', label: 'PostgreSQL / SQLite', icon: <Database className="w-4 h-4 text-emerald-400" /> },
            { id: 'CHROMADB_VECTORS', label: 'ChromaDB Vectors', icon: <Cpu className="w-4 h-4 text-void-silver" /> },
            { id: 'CACHE_FAST_LOOKUP', label: 'Fast Cache Adapter', icon: <HardDrive className="w-4 h-4 text-void-silver" /> },
            { id: 'SNAPSHOT_REPLICA', label: 'Snapshot Replica', icon: <Layers className="w-4 h-4 text-void-silver" /> },
          ].map((adapter) => (
            <div
              key={adapter.id}
              className="p-3.5 rounded-lg bg-void-secondary border border-void-border flex flex-col justify-between gap-3"
            >
              <div className="flex items-center space-x-2">
                {adapter.icon}
                <span className="font-sans font-medium text-xs text-void-white">{adapter.label}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                loading={checkingLayer === adapter.id}
                icon={<Activity className="w-3 h-3" />}
                onClick={() => handlePingAdapter(adapter.id)}
              >
                Ping Health
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <Card title="Storage Layer Endpoints" subtitle="Configured adapter paths and simulation buffers">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="PostgreSQL / Relational Primary URI"
              value={pgEndpoint}
              onChange={(e) => setPgEndpoint(e.target.value)}
              helperText="Configured by server environment"
              leftIcon={<Database className="w-3.5 h-3.5" />}
            />
            <Input
              label="ChromaDB Persistence Directory"
              value={chromaDir}
              onChange={(e) => setChromaDir(e.target.value)}
              helperText="Directory storing high-dimensional vector embeddings"
              leftIcon={<Cpu className="w-3.5 h-3.5" />}
            />
            <Input
              label="Simulated Fast Cache TTL (Seconds)"
              value={cacheTtl}
              onChange={(e) => setCacheTtl(e.target.value)}
              helperText="Time-To-Live before unpurged cache keys expire"
              leftIcon={<HardDrive className="w-3.5 h-3.5" />}
            />
            <Input
              label="Eventual Consistency Jitter (ms)"
              value={jitterMs}
              onChange={(e) => setJitterMs(e.target.value)}
              helperText="Simulated replication delay across nodes"
              leftIcon={<Layers className="w-3.5 h-3.5" />}
            />
          </div>
        </Card>

        <Card title="Security & Non-Repudiation Policies">
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-void-secondary border border-void-border flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="font-display font-medium text-sm text-void-white flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>SHA-256 Canonical JSON Sealing</span>
                </div>
                <p className="font-sans text-void-subtext">
                  Every verification result computes a 64-character hexadecimal manifest signature.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded text-[10px] font-mono border border-emerald-500/30 text-emerald-400 bg-emerald-950/15 shrink-0">
                ACTIVE
              </span>
            </div>

            <div className="p-3.5 rounded-lg bg-void-secondary border border-void-border flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="font-display font-medium text-sm text-void-white flex items-center space-x-2">
                  <Sliders className="w-4 h-4 text-void-silver" />
                  <span>Workspace Operation Scope</span>
                </div>
                <p className="font-sans text-void-subtext">
                  Operations are restricted to registered assets and authorized checks in this workspace.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded text-[10px] font-mono border border-void-border text-void-silver bg-void-card shrink-0">
                ENFORCED
              </span>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="primary">
            Save Platform Settings
          </Button>
        </div>
      </form>
    </div>
  );
};
