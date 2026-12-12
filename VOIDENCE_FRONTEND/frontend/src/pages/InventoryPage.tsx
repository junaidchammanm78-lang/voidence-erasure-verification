import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import { SensitivityBadge, StorageLayerBadge, DataSourceBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { SyntheticRecord, SensitivityLevel } from '../types';
import { inventoryApi, DataSourceOrigin } from '../services/api';

export const InventoryPage: React.FC = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSensitivity, setSelectedSensitivity] = useState<string>('ALL');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<SyntheticRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<SyntheticRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>('BACKEND_LIVE');

  const [newRecordId, setNewRecordId] = useState('');
  const [newUserId, setNewUserId] = useState('');
  const [newCategory, setNewCategory] = useState('Customer Support Query');
  const [newContent, setNewContent] = useState('');
  const [newSensitivity, setNewSensitivity] = useState<SensitivityLevel>('CONFIDENTIAL');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await inventoryApi.list({
        category: 'ALL',
        sensitivity: selectedSensitivity,
        search: searchTerm,
      });
      setRecords(res.items);
      setTotalCount(res.total);
      setDataSource(res._source);
    } catch {
      toast('error', 'Fetch Failed', 'Unable to retrieve records from storage.');
    } finally {
      setLoading(false);
    }
  }, [selectedSensitivity, searchTerm, toast]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) {
      toast('warning', 'Content Required', 'Please enter a synthetic test payload.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await inventoryApi.create({
        record_id: newRecordId,
        user_id: newUserId,
        category: newCategory,
        content: newContent,
        sensitivity_level: newSensitivity,
        target_layers: ['POSTGRES_PRIMARY', 'CHROMADB_VECTORS'],
        metadata_payload: { registered_by: 'auditor_console', timestamp: new Date().toISOString() },
      });

      toast('success', 'Asset Registered', `Asset ${created.record_id} registered.`);
      setIsRegisterModalOpen(false);
      setNewContent('');
      fetchRecords();
    } catch (err: any) {
      toast('error', 'Registration Error', err.message || 'Could not register test record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: DataTableColumn<SyntheticRecord>[] = [
    {
      key: 'record_id',
      header: 'Record ID',
      render: (r) => <span className="font-mono font-medium text-void-white">{r.record_id}</span>,
    },
    {
      key: 'user_id',
      header: 'User ID',
      render: (r) => <span className="font-mono text-void-silver">{r.user_id}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => <span className="font-sans text-void-text">{r.category}</span>,
    },
    {
      key: 'sensitivity',
      header: 'Sensitivity',
      render: (r) => <SensitivityBadge level={r.sensitivity_level} />,
    },
    {
      key: 'layers',
      header: 'Target Storage Layers',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.target_layers.map((l) => (
            <StorageLayerBadge key={l} layer={l} />
          ))}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (r) => (
        <Button variant="ghost" size="sm" onClick={() => setSelectedRecord(r)}>
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-void-white tracking-tight">
              Data Inventory
            </h1>
            <DataSourceBadge source={dataSource} />
          </div>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Module 1 &bull; Register, inspect, and track isolated synthetic test records across target storage tiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setIsRegisterModalOpen(true)}
          >
            Register Asset
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Card>
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="relative w-full lg:w-80">
            <Search className="w-3.5 h-3.5 text-void-muted absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ID, user, content, or category..."
              className="w-full bg-void-secondary border border-void-border rounded-md pl-9 pr-3 py-1.5 text-xs font-sans text-void-text placeholder-void-muted focus:outline-none focus:border-void-silver transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-mono text-void-muted flex items-center mr-1">
              <Filter className="w-3 h-3 mr-1" /> Sensitivity:
            </span>
            {['ALL', 'PUBLIC', 'INTERNAL', 'CONFIDENTIAL', 'RESTRICTED'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedSensitivity(lvl)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                  selectedSensitivity === lvl
                    ? 'bg-void-surface text-void-white border-void-silver'
                    : 'bg-void-secondary text-void-subtext border-void-border hover:text-void-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Inventory Table */}
      <Card
        title={`Registered Assets (${totalCount})`}
        subtitle="Data assets mapped to configured storage locations"
      >
        <DataTable
          columns={columns}
          data={records}
          rowKey={(r) => r.record_id}
          loading={loading}
          emptyTitle="No records registered yet"
          emptyDescription="Register your first data record to begin verification."
          emptyAction={
            <Button variant="secondary" size="sm" onClick={() => setIsRegisterModalOpen(true)}>
              Register Data Record
            </Button>
          }
        />
      </Card>

      {/* Record Inspection Modal */}
      <Modal
        isOpen={selectedRecord !== null}
        onClose={() => setSelectedRecord(null)}
        title={`Record Specification: ${selectedRecord?.record_id}`}
        subtitle="Complete synthetic record metadata and cross-layer placement details"
        footer={
          <Button variant="ghost" onClick={() => setSelectedRecord(null)}>
            Close
          </Button>
        }
      >
        {selectedRecord && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-lg bg-void-secondary border border-void-border space-y-1.5">
              <span className="text-[10px] font-mono text-void-muted uppercase">Synthetic Payload</span>
              <p className="text-void-white font-sans text-sm leading-relaxed">{selectedRecord.content}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="p-3 rounded-lg bg-void-secondary border border-void-border">
                <span className="text-[10px] text-void-muted">Associated User ID</span>
                <div className="text-void-white font-medium mt-0.5">{selectedRecord.user_id}</div>
              </div>
              <div className="p-3 rounded-lg bg-void-secondary border border-void-border">
                <span className="text-[10px] text-void-muted">Sensitivity Tier</span>
                <div className="mt-0.5">
                  <SensitivityBadge level={selectedRecord.sensitivity_level} />
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-void-muted uppercase">Placed Storage Tiers</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {selectedRecord.target_layers.map((l) => (
                  <StorageLayerBadge key={l} layer={l} />
                ))}
              </div>
            </div>

            {(selectedRecord.metadata || selectedRecord.metadata_payload) && (
              <div className="p-3 rounded-lg bg-void-secondary border border-void-border font-mono">
                <span className="text-[10px] text-void-muted">Metadata</span>
                <pre className="text-[11px] text-void-silver mt-1 overflow-x-auto">
                  {JSON.stringify(selectedRecord.metadata || selectedRecord.metadata_payload, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Register Record Modal */}
      <Modal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        title="Register a data asset"
        subtitle="Add only the asset information needed for an authorized verification"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsRegisterModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={isSubmitting} onClick={handleCreateRecord}>
              Confirm Registration
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateRecord} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Record Identifier"
              value={newRecordId}
              onChange={(e) => setNewRecordId(e.target.value)}
              required
            />
            <Input
              label="User ID"
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              required
            />
          </div>

          <Input
            label="Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-mono font-medium text-void-subtext mb-1">
              Synthetic Content / Prompt
            </label>
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Enter synthetic text prompt or transcript (no real PII)..."
              rows={3}
              className="w-full bg-void-secondary border border-void-border rounded-md px-3 py-2 text-xs font-sans text-void-text focus:outline-none focus:border-void-silver"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono font-medium text-void-subtext mb-1">
                Sensitivity Level
              </label>
              <select
                value={newSensitivity}
                onChange={(e) => setNewSensitivity(e.target.value as SensitivityLevel)}
                className="w-full bg-void-secondary border border-void-border rounded-md px-3 py-2 text-xs font-mono text-void-text focus:outline-none focus:border-void-silver"
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="INTERNAL">INTERNAL</option>
                <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                <option value="RESTRICTED">RESTRICTED</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-void-subtext mb-1">
                Target Layers
              </label>
              <div className="text-[11px] font-mono text-void-silver pt-2">
                PostgreSQL + ChromaDB
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
