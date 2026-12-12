import React, { useEffect, useState } from 'react';
import { Bell, CircleHelp, FileCheck2, History, Plus } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import { verificationApi, evidenceApi } from '../services/api';
import { useRouter } from '../context/RouterContext';

export const VerificationHistoryPage: React.FC = () => {
  const { navigate } = useRouter();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verificationApi.listRuns().then((response) => setRows(response.items)).finally(() => setLoading(false));
  }, []);

  const columns: DataTableColumn<any>[] = [
    { key: 'run', header: 'Verification', render: (row) => <span className="font-mono text-void-white">{row.run_id}</span> },
    { key: 'asset', header: 'Asset', render: (row) => <span className="font-mono text-void-silver">{row.record_id}</span> },
    { key: 'status', header: 'Status', render: (row) => <span className="text-void-white">{row.overall_status || 'Pending'}</span> },
    { key: 'date', header: 'Started', align: 'right', render: (row) => <span className="text-void-muted">{row.started_at ? new Date(row.started_at).toLocaleString() : '—'}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-display text-2xl font-bold text-void-white">Verification History</h1><p className="text-sm text-void-subtext mt-1">Review completed and pending verification runs.</p></div>
        <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={() => navigate('/new-verification')}>New Verification</Button>
      </div>
      <Card title="Verification runs">
        <DataTable columns={columns} data={rows} rowKey={(row) => row.run_id} loading={loading} emptyTitle="No verification activity available" emptyDescription="Start a verification to create your first result." emptyAction={<Button size="sm" onClick={() => navigate('/new-verification')}>Start Verification</Button>} />
      </Card>
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    evidenceApi.list().then((response) => setReports(response.items)).finally(() => setLoading(false));
  }, []);

  const columns: DataTableColumn<any>[] = [
    { key: 'report', header: 'Report', render: (row) => <span className="font-mono text-void-white">{row.evidence_id}</span> },
    { key: 'asset', header: 'Asset', render: (row) => <span className="font-mono text-void-silver">{row.record_id}</span> },
    { key: 'status', header: 'Result', render: (row) => <span className="text-void-white">{row.overall_status}</span> },
  ];

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold text-void-white">Reports</h1><p className="text-sm text-void-subtext mt-1">Access evidence summaries generated from verification runs.</p></div>
      <Card title="Available reports">
        <DataTable columns={columns} data={reports} rowKey={(row) => row.evidence_id} loading={loading} emptyTitle="No reports available" emptyDescription="Reports are created after a verification run produces evidence." />
      </Card>
    </div>
  );
};

export const NotificationsPage: React.FC = () => (
  <div className="space-y-6">
    <div><h1 className="font-display text-2xl font-bold text-void-white">Notifications</h1><p className="text-sm text-void-subtext mt-1">Updates about verification requests and account security.</p></div>
    <Card><div className="py-10 text-center space-y-3"><Bell className="w-6 h-6 mx-auto text-void-muted" /><h3 className="font-display text-sm text-void-white">No notifications</h3><p className="text-xs text-void-subtext">New verification updates will appear here.</p></div></Card>
  </div>
);

export const HelpPage: React.FC = () => (
  <div className="max-w-4xl space-y-6">
    <div><h1 className="font-display text-2xl font-bold text-void-white">Help & Support</h1><p className="text-sm text-void-subtext mt-1">Simple guidance for using VOIDENCE.</p></div>
    <Card title="Frequently asked questions">
      <div className="divide-y divide-void-border">
        {[
          ['What does a Verified result mean?', 'Configured checks found no detectable residual copy in the locations that the run was able to inspect. It does not prove every possible system or physical location was checked.'],
          ['What does Requires Review mean?', 'The system could not reach a clear conclusion. Review the report, verification limitations, and recommended next action.'],
          ['Does VOIDENCE delete data?', 'VOIDENCE is a verification platform. It evaluates deletion outcomes and records evidence rather than claiming that an unperformed deletion succeeded.'],
          ['How should I protect my account?', 'Use a strong unique password and always verify email or phone access when prompted.'],
        ].map(([question, answer]) => (
          <details key={question} className="group py-4">
            <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-medium text-void-white">{question}<CircleHelp className="w-4 h-4 text-void-muted group-open:rotate-12" /></summary>
            <p className="pt-3 pr-8 text-xs text-void-subtext leading-relaxed">{answer}</p>
          </details>
        ))}
      </div>
    </Card>
  </div>
);
