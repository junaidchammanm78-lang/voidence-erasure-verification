import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, FileCheck2, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { inventoryApi, deletionApi, verificationApi } from '../services/api';
import { useToast } from '../components/ui/Toast';

interface AssetOption {
  record_id: string;
  category: string;
}

export const NewVerificationPage: React.FC = () => {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [assets, setAssets] = useState<AssetOption[]>([]);
  const [assetId, setAssetId] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  useEffect(() => {
    inventoryApi.list().then((response) =>
      setAssets(response.items.map((item) => ({ record_id: item.record_id, category: item.category })))
    );
  }, []);

  const startVerification = async () => {
    setLoading(true);
    try {
      const deletion = await deletionApi.create(assetId, reason || notes);
      const run = await verificationApi.executeRun({
        deletion_request_id: deletion.request_id,
        record_id: assetId,
      });
      setResult(run);
      setStep(5);
      toast('success', 'Verification Started', 'The verification run completed and results were recorded.');
    } catch (error: any) {
      toast('error', 'Verification Could Not Start', error.message || 'Please review the request and try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = ['Select asset', 'Required details', 'Review', 'Start verification'];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-void-white">New Verification</h1>
        <p className="text-sm text-void-subtext mt-1">A guided workflow for checking where authorized data may remain.</p>
      </div>

      {step < 5 && (
        <div className="flex items-center gap-2" aria-label={`Step ${step} of ${steps.length}`}>
          {steps.map((label, index) => {
            const number = index + 1;
            const active = number === step;
            const complete = number < step;
            return (
              <div key={label} className="flex-1 min-w-0">
                <div className={`h-1 rounded-full ${complete ? 'bg-emerald-500' : active ? 'bg-void-silver' : 'bg-void-border'}`} />
                <p className={`mt-2 text-[11px] truncate ${active ? 'text-void-white' : 'text-void-muted'}`}>{number}. {label}</p>
              </div>
            );
          })}
        </div>
      )}

      {step === 1 && (
        <Card title="Step 1: Select the data or storage asset" subtitle="Choose an asset already registered in your workspace.">
          {assets.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-void-white">No registered assets yet</p>
              <p className="text-xs text-void-subtext">Register an asset before starting a verification.</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {assets.map((asset) => (
                <button
                  key={asset.record_id}
                  type="button"
                  onClick={() => setAssetId(asset.record_id)}
                  className={`text-left p-4 rounded-lg border transition-colors ${
                    assetId === asset.record_id ? 'border-void-silver bg-void-surface' : 'border-void-border bg-void-secondary hover:border-void-silver/40'
                  }`}
                >
                  <div className="font-mono text-xs text-void-white">{asset.record_id}</div>
                  <div className="text-xs text-void-subtext mt-1">{asset.category}</div>
                </button>
              ))}
            </div>
          )}
          <div className="flex justify-end mt-5">
            <Button variant="primary" disabled={!assetId} rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => setStep(2)}>Continue</Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title="Step 2: Provide verification details" subtitle="Only add the information needed to explain and authorize this check.">
          <div className="space-y-4">
            <Input label="Reason for verification" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Example: Confirm deletion request completed" helperText="Use simple, clear language." />
            <div>
              <label className="block text-xs font-medium text-void-subtext mb-1">Additional notes (optional)</label>
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} className="w-full rounded-md border border-void-border bg-void-secondary px-3 py-2 text-sm text-void-text focus:border-void-silver focus:outline-none focus:ring-1 focus:ring-void-silver" />
            </div>
          </div>
          <div className="flex justify-between mt-5">
            <Button variant="ghost" icon={<ArrowLeft className="w-4 h-4" />} onClick={() => setStep(1)}>Back</Button>
            <Button variant="primary" disabled={!reason.trim()} rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => setStep(3)}>Continue</Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card title="Step 3: Review your request" subtitle="Confirm the asset and purpose before starting.">
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-void-border bg-void-secondary p-4"><dt className="text-xs text-void-muted">Asset</dt><dd className="mt-1 font-mono text-void-white">{assetId}</dd></div>
            <div className="rounded-lg border border-void-border bg-void-secondary p-4"><dt className="text-xs text-void-muted">Reason</dt><dd className="mt-1 text-void-white">{reason}</dd></div>
          </dl>
          <div className="mt-4 p-4 rounded-lg border border-amber-500/25 bg-amber-950/10 text-xs text-void-subtext">
            Starting verification authorizes VOIDENCE to check the configured storage locations for residual data.
          </div>
          <div className="flex justify-between mt-5">
            <Button variant="ghost" icon={<ArrowLeft className="w-4 h-4" />} onClick={() => setStep(2)}>Back</Button>
            <Button variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => setStep(4)}>Continue</Button>
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card title="Step 4: Start the verification" subtitle="The system will run the configured checks and record a report.">
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full border border-void-border bg-void-secondary flex items-center justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin text-void-white" /> : <ShieldCheck className="w-5 h-5 text-void-silver" />}
            </div>
            <p className="text-sm text-void-subtext">{loading ? 'Running verification checks...' : 'Ready to start.'}</p>
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" disabled={loading} icon={<ArrowLeft className="w-4 h-4" />} onClick={() => setStep(3)}>Back</Button>
            <Button variant="primary" loading={loading} icon={<CheckCircle2 className="w-4 h-4" />} onClick={startVerification}>Start Verification</Button>
          </div>
        </Card>
      )}

      {step === 5 && result && (
        <Card title="Verification result" subtitle="Actual result generated by the verification system.">
          <div className="p-5 rounded-lg border border-void-border bg-void-secondary">
            <div className="flex items-center gap-3">
              <FileCheck2 className="w-5 h-5 text-void-silver" />
              <div>
                <p className="text-sm font-medium text-void-white">{result.overall_status || 'Pending'}</p>
                <p className="text-xs text-void-subtext mt-1">Run reference: {result.run_id}</p>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
