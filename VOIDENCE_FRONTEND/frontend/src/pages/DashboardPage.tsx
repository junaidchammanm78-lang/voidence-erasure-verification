import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock3, FileText, Plus, ShieldAlert } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { MetricCard } from '../components/ui/MetricCard';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import { verificationApi, deletionApi } from '../services/api';
import { useRouter } from '../context/RouterContext';

export const DashboardPage: React.FC = () => {
  const { navigate } = useRouter();
  const [loading, setLoading] = useState(true);
  const [runs, setRuns] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([verificationApi.listRuns(), deletionApi.list()])
      .then(([runResponse, deletionResponse]) => {
        setRuns(runResponse.items);
        setRequests(deletionResponse.items);
      })
      .finally(() => setLoading(false));
  }, []);

  const verified = runs.filter((run) => run.overall_status === 'VERIFIED').length;
  const failed = runs.filter((run) => run.overall_status === 'RESIDUAL_FOUND').length;
  const pending = requests.filter((request) => request.status !== 'VERIFICATION_COMPLETED').length;

  const columns: DataTableColumn<any>[] = [
    { key: 'run', header: 'Verification', render: (row) => <span className="font-mono text-void-white">{row.run_id}</span> },
    { key: 'asset', header: 'Asset', render: (row) => <span className="font-mono text-void-silver">{row.record_id}</span> },
    { key: 'status', header: 'Status', render: (row) => <span className="text-void-white">{row.overall_status || 'Pending'}</span> },
    { key: 'date', header: 'Started', align: 'right', render: (row) => <span className="text-void-muted">{row.started_at ? new Date(row.started_at).toLocaleString() : '—'}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">Verified workspace</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-void-white">Overview</h1>
          <p className="mt-1 text-sm text-void-subtext">Understand verification activity and take the next safe action.</p>
        </div>
        <Button variant="primary" size="lg" icon={<Plus className="w-4 h-4" />} onClick={() => navigate('/new-verification')}>
          Start New Verification
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="Total verification requests" value={loading ? '—' : requests.length} detail="Recorded requests" icon={<FileText className="w-4 h-4" />} />
        <MetricCard label="Verified" value={loading ? '—' : verified} detail="Configured checks passed" tone="verified" icon={<CheckCircle2 className="w-4 h-4" />} />
        <MetricCard label="Failed" value={loading ? '—' : failed} detail="Residual findings" tone="residual" icon={<ShieldAlert className="w-4 h-4" />} />
        <MetricCard label="Pending" value={loading ? '—' : pending} detail="Awaiting completion" tone="warning" icon={<Clock3 className="w-4 h-4" />} />
      </div>

      <Card
        title="Recent verification activity"
        subtitle="The latest actual verification runs in this workspace"
        headerAction={<Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />} onClick={() => navigate('/verification-history')}>View history</Button>}
      >
        <DataTable
          columns={columns}
          data={runs.slice(0, 8)}
          rowKey={(row) => row.run_id}
          loading={loading}
          emptyTitle="No verification activity available"
          emptyDescription="Start your first verification to see a real result here."
          emptyAction={<Button size="sm" icon={<Plus className="w-3.5 h-3.5" />} onClick={() => navigate('/new-verification')}>Start Verification</Button>}
        />
      </Card>
    </div>
  );
};
