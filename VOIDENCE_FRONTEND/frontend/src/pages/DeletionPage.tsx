import React, { useState, useEffect, useCallback } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import { DeletionStatusBadge, StorageLayerBadge, StatusBadge, DataSourceBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { DeletionRequest, DeletionStatus } from '../types';
import { deletionApi, inventoryApi, DataSourceOrigin } from '../services/api';
import { useRouter } from '../context/RouterContext';

export const DeletionPage: React.FC = () => {
  const { toast } = useToast();
  const { navigate } = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [deletionNotes, setDeletionNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requests, setRequests] = useState<DeletionRequest[]>([]);
  const [availableRecords, setAvailableRecords] = useState<{ id: string; category: string }[]>([]);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>('BACKEND_LIVE');

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await deletionApi.list();
      setRequests(res.items);
      setDataSource(res._source);
    } catch {
      toast('error', 'Fetch Error', 'Failed to retrieve deletion requests.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchAvailableRecords = useCallback(async () => {
    try {
      const res = await inventoryApi.list();
      setAvailableRecords(res.items.map((r) => ({ id: r.record_id, category: r.category })));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchRequests();
    fetchAvailableRecords();
  }, [fetchRequests, fetchAvailableRecords]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const created = await deletionApi.create(selectedRecordId, deletionNotes);
      toast('success', 'Deletion Request Dispatched', `Issued ${created.request_id} for ${selectedRecordId}`);
      setIsModalOpen(false);
      fetchRequests();
    } catch (err: any) {
      toast('error', 'Request Failed', err.message || 'Could not issue deletion order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdvanceStatus = async (reqId: string, currentStatus: DeletionStatus) => {
    let nextStatus: DeletionStatus = 'CONFIRMED_BY_APP';
    let notes = 'Primary app reported record unlinked from primary tablespace.';

    if (currentStatus === 'CONFIRMED_BY_APP') {
      nextStatus = 'VERIFICATION_PENDING';
      notes = 'Scheduled for independent cross-layer verification audit.';
    }

    try {
      const updated = await deletionApi.updateStatus(reqId, nextStatus, notes);
      toast('info', 'Lifecycle Updated', `${reqId} transitioned to ${updated.status}`);
      fetchRequests();
    } catch (err: any) {
      toast('error', 'Update Error', err.message);
    }
  };

  const columns: DataTableColumn<DeletionRequest>[] = [
    {
      key: 'request_id',
      header: 'Request ID',
      render: (req) => <span className="font-mono font-medium text-void-white">{req.request_id}</span>,
    },
    {
      key: 'record_id',
      header: 'Target Record',
      render: (req) => <span className="font-mono text-void-silver">{req.record_id}</span>,
    },
    {
      key: 'status',
      header: 'Lifecycle State',
      render: (req) => <DeletionStatusBadge status={req.status} />,
    },
    {
      key: 'layers',
      header: 'Target Layers',
      render: (req) => (
        <div className="flex flex-wrap gap-1">
          {(req.target_layers || ['POSTGRES_PRIMARY', 'CHROMADB_VECTORS']).map((l) => (
            <StorageLayerBadge key={l} layer={l} />
          ))}
        </div>
      ),
    },
    {
      key: 'outcome',
      header: 'Verification Result',
      render: (req) => <StatusBadge status={req.verification_status || 'NOT_TESTED'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (req) => (
        <div className="inline-flex items-center justify-end gap-2">
          {req.status === 'REQUESTED' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleAdvanceStatus(req.request_id, req.status)}
            >
              Confirm App Delete
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ArrowRight className="w-3 h-3" />}
            onClick={() => navigate('/residual-detection')}
          >
            Audit Layers
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-void-white tracking-tight">
              Deletion Monitor
            </h1>
            <DataSourceBadge source={dataSource} />
          </div>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Module 2 &bull; Track deletion lifecycles independently from primary application confirmations.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => setIsModalOpen(true)}
        >
          Create Deletion Request
        </Button>
      </div>

      {/* 4-Stage Pipeline Card */}
      <Card title="Deletion Lifecycle Verification Sequence">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { stage: 'STAGE 01', title: '1. Request Issued', desc: 'Policy or test triggers synthetic erasure order.', accent: 'text-void-white' },
            { stage: 'STAGE 02', title: '2. App Confirmation', desc: 'Primary database reports row unlinked or purged.', accent: 'text-void-white' },
            { stage: 'STAGE 03', title: '3. Cross-Layer Probe', desc: 'VOIDENCE interrogates ChromaDB, caches & replicas.', accent: 'text-amber-400' },
            { stage: 'STAGE 04', title: '4. SHA-256 Manifest', desc: 'Evidence record generated and cryptographically sealed.', accent: 'text-emerald-400' },
          ].map((s) => (
            <div key={s.stage} className="p-3.5 rounded-lg bg-void-secondary border border-void-border space-y-1">
              <div className="text-[10px] font-mono text-void-muted">{s.stage}</div>
              <div className={`font-display font-semibold text-sm ${s.accent}`}>{s.title}</div>
              <p className="text-xs font-sans text-void-subtext leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Requests Table */}
      <Card
        title={`Active Deletion Requests (${requests.length})`}
        subtitle="Synchronized with deletion request ledger"
      >
        <DataTable
          columns={columns}
          data={requests}
          rowKey={(req) => req.request_id}
          loading={loading}
          emptyTitle="No deletion requests found"
          emptyDescription="Create a controlled deletion request to start cross-layer verification."
        />
      </Card>

      {/* Create Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Dispatch Deletion Request"
        subtitle="Create a tracked deletion request for a registered synthetic record"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={isSubmitting} onClick={handleCreateRequest}>
              Submit Deletion Order
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
          <div>
            <label className="block font-mono text-void-subtext mb-1">Target Synthetic Record</label>
            <select
              value={selectedRecordId}
              onChange={(e) => setSelectedRecordId(e.target.value)}
              className="w-full bg-void-secondary border border-void-border rounded-md px-3 py-2 font-mono text-void-text focus:outline-none focus:border-void-silver"
            >
              {(availableRecords.length > 0
                ? availableRecords
                : [{ id: 'SYN-REC-001', category: 'Customer Support Query' }]
              ).map((rec) => (
                <option key={rec.id} value={rec.id}>
                  {rec.id} ({rec.category})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Audit Justification Notes"
            value={deletionNotes}
            onChange={(e) => setDeletionNotes(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
};
