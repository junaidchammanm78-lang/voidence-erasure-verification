import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, Download, CheckCircle2, AlertTriangle, Copy } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import { StatusBadge, DataSourceBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { VerificationStatus } from '../types';
import { evidenceApi, DataSourceOrigin } from '../services/api';

interface EvidenceItem {
  evidence_id: string;
  verification_run_id: string;
  deletion_request_id: string;
  record_id: string;
  overall_status: VerificationStatus;
  sha256_hash: string;
  generated_at: string;
  canonical_payload: Record<string, unknown>;
}

export const EvidencePage: React.FC = () => {
  const { toast } = useToast();
  const [evidenceRecords, setEvidenceRecords] = useState<EvidenceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    status: 'MATCH' | 'FAIL';
    explanation: string;
    stored_hash: string;
    calculated_hash: string;
  } | null>(null);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>('BACKEND_LIVE');

  const fetchEvidence = useCallback(async () => {
    setLoading(true);
    try {
      const res = await evidenceApi.list();
      setEvidenceRecords(res.items as EvidenceItem[]);
      setDataSource(res._source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvidence();
  }, [fetchEvidence]);

  const handleVerifyIntegrity = async (rec: EvidenceItem) => {
    setIsVerifying(true);
    setVerificationResult(null);
    try {
      const res = await evidenceApi.verify(rec.evidence_id);
      setVerificationResult({
        status: res.is_tamper_free ? 'MATCH' : 'FAIL',
        explanation: res.explanation,
        stored_hash: res.stored_hash,
        calculated_hash: res.calculated_hash,
      });
      if (res.is_tamper_free) {
        toast('success', 'Integrity Verified', 'Recomputed SHA-256 matches sealed audit manifest.');
      } else {
        toast('error', 'Tampering Detected', 'Payload hash mismatch detected!');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSimulateTamper = async (rec: EvidenceItem) => {
    await evidenceApi.simulateTamper(rec.evidence_id);
    await fetchEvidence();
    const res = await evidenceApi.verify(rec.evidence_id);
    setVerificationResult({
      status: res.is_tamper_free ? 'MATCH' : 'FAIL',
      explanation: res.explanation,
      stored_hash: res.stored_hash,
      calculated_hash: res.calculated_hash,
    });
    setSelectedEvidence((prev) =>
      prev
        ? {
            ...prev,
            canonical_payload: { ...prev.canonical_payload, overall_status: 'TAMPERED_FORGED_RESULT' },
          }
        : null
    );
    toast('error', 'Tampering Simulated', 'Payload altered in sandbox; SHA-256 verification flagged mismatch.');
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    toast('info', 'Hash Copied', 'SHA-256 signature copied to clipboard.');
  };

  const handleExportManifest = async (evidenceId?: string) => {
    const id = evidenceId || evidenceRecords[0]?.evidence_id;
    if (!id) return;
    const bundle = await evidenceApi.export(id);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `voidence_${id}_manifest.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast('success', 'Manifest Exported', `Downloaded signed audit bundle for ${id}.`);
  };

  const columns: DataTableColumn<EvidenceItem>[] = [
    {
      key: 'id',
      header: 'Evidence ID',
      render: (ev) => <span className="font-mono font-medium text-void-white">{ev.evidence_id}</span>,
    },
    {
      key: 'run',
      header: 'Verification Run',
      render: (ev) => <span className="font-mono text-void-silver">{ev.verification_run_id}</span>,
    },
    {
      key: 'record',
      header: 'Record',
      render: (ev) => <span className="font-mono text-void-subtext">{ev.record_id}</span>,
    },
    {
      key: 'status',
      header: 'Audit Finding',
      render: (ev) => <StatusBadge status={ev.overall_status} />,
    },
    {
      key: 'hash',
      header: 'SHA-256 Digest',
      render: (ev) => (
        <button
          type="button"
          onClick={() => handleCopyHash(ev.sha256_hash)}
          className="font-mono text-[11px] text-void-silver hover:text-void-white inline-flex items-center space-x-1.5"
          title="Click to copy SHA-256 digest"
        >
          <span className="truncate max-w-[140px]">{ev.sha256_hash}</span>
          <Copy className="w-3 h-3 text-void-muted shrink-0" />
        </button>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (ev) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setSelectedEvidence(ev);
            setVerificationResult(null);
          }}
        >
          Inspect Manifest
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
              Evidence Centre
            </h1>
            <DataSourceBadge source={dataSource} />
          </div>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Module 7 &bull; Cryptographic non-repudiation manifests and SHA-256 tamper detection.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={<Download className="w-3.5 h-3.5" />}
          onClick={() => handleExportManifest()}
        >
          Export Audit Bundle JSON
        </Button>
      </div>

      {/* Integrity vs Truth Axiom */}
      <div className="p-4 rounded-xl bg-void-card border border-void-border surface-hairline space-y-1.5 text-xs">
        <div className="flex items-center space-x-2 font-mono text-void-warning font-semibold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>INTEGRITY VS. TRUTH DISCLOSURE</span>
        </div>
        <p className="font-sans text-void-subtext leading-relaxed">
          The SHA-256 digest guarantees that an evidence manifest has remained mathematically unaltered since observation time. It does <strong>not</strong> independently certify untracked side-channels or physical disk sector sanitization.
        </p>
      </div>

      {/* Table */}
      <Card title={`Sealed Evidence Manifests (${evidenceRecords.length})`}>
        <DataTable
          columns={columns}
          data={evidenceRecords}
          rowKey={(ev) => ev.evidence_id}
          loading={loading}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={selectedEvidence !== null}
        onClose={() => setSelectedEvidence(null)}
        title={`Evidence Manifest: ${selectedEvidence?.evidence_id}`}
        subtitle="Canonical payload and non-repudiation cryptographic verification"
        maxWidth="max-w-2xl"
        footer={
          selectedEvidence && (
            <>
              <Button variant="ghost" onClick={() => setSelectedEvidence(null)}>
                Close
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleSimulateTamper(selectedEvidence)}>
                Simulate Tamper
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={isVerifying}
                icon={<ShieldCheck className="w-3.5 h-3.5" />}
                onClick={() => handleVerifyIntegrity(selectedEvidence)}
              >
                Verify SHA-256 Integrity
              </Button>
            </>
          )
        }
      >
        {selectedEvidence && (
          <div className="space-y-4 text-xs">
            {verificationResult?.status === 'MATCH' && (
              <div className="p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-500/40 text-emerald-400 flex items-center space-x-2 font-mono">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{verificationResult.explanation}</span>
              </div>
            )}

            {verificationResult?.status === 'FAIL' && (
              <div className="p-3.5 rounded-lg bg-rose-950/20 border border-rose-500/40 text-rose-400 space-y-1.5 font-mono">
                <div className="flex items-center space-x-2 font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{verificationResult.explanation}</span>
                </div>
                <div className="text-[11px] text-rose-300 break-all">
                  <div>Stored:     {verificationResult.stored_hash}</div>
                  <div>Calculated: {verificationResult.calculated_hash}</div>
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-lg bg-void-secondary border border-void-border space-y-1 font-mono">
              <span className="text-[10px] text-void-muted uppercase">SHA-256 Cryptographic Hash</span>
              <div className="text-void-white break-all text-[11px]">{selectedEvidence.sha256_hash}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
              <div className="p-3 rounded-lg bg-void-secondary border border-void-border">
                <span className="text-[10px] text-void-muted">Deletion Request</span>
                <div className="text-void-white font-medium mt-0.5">{selectedEvidence.deletion_request_id}</div>
              </div>
              <div className="p-3 rounded-lg bg-void-secondary border border-void-border">
                <span className="text-[10px] text-void-muted">Observation Timestamp</span>
                <div className="text-void-white mt-0.5">{selectedEvidence.generated_at}</div>
              </div>
            </div>

            <div className="font-mono">
              <span className="text-[10px] text-void-muted uppercase">Canonical Manifest JSON</span>
              <pre className="p-3.5 rounded-lg bg-void-secondary border border-void-border text-[11px] text-void-silver overflow-x-auto mt-1.5 max-h-52">
                {JSON.stringify(selectedEvidence.canonical_payload, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
