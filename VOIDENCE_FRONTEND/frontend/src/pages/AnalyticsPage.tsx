import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Target,
  Clock,
  Layers,
  Cpu,
  Database,
  HardDrive,
  FileSpreadsheet,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { MetricCard } from '../components/ui/MetricCard';
import { DataSourceBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { analyticsApi, DataSourceOrigin } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const { toast } = useToast();
  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>('BACKEND_LIVE');
  const [metrics, setMetrics] = useState<any | null>(null);

  useEffect(() => {
    analyticsApi.getMetrics().then((res) => {
      setMetrics(res);
      if (res._source) setDataSource(res._source);
    });
  }, []);

  const emp = metrics?.empirical_measured || {
    detection_precision_percent: 0,
    detection_recall_percent: 0,
    false_positive_rate_percent: 0,
    mean_audit_latency_ms: 0,
    layer_coverage_percent: 0,
    total_synthetic_records: 0,
    total_deletion_requests: 0,
    verified_clean_runs: 0,
    residuals_detected_runs: 0,
  };

  const benchmarkComparison = [
    { metric: 'Precision', measured: emp.detection_precision_percent, target: 99.0 },
    { metric: 'Recall', measured: emp.detection_recall_percent, target: 95.0 },
    { metric: 'Coverage', measured: emp.layer_coverage_percent, target: 100.0 },
    { metric: 'Speed Score', measured: emp.total_verification_runs ? 100 - Math.round(emp.mean_audit_latency_ms / 10) : 0, target: 90.0 },
  ];

  const layerBreakdown = metrics?.storage_layer_breakdown || [];

  const handleDownloadCsv = () => {
    setDownloadingCsv(true);
    try {
      const csvHeader = 'Metric Name,Measured Value,Unit,Category\n';
      const rows = [
        `Verification Coverage,${emp.layer_coverage_percent},%,Architecture`,
        `Detection Precision,${emp.detection_precision_percent},%,Accuracy`,
        `Detection Recall,${emp.detection_recall_percent},%,Accuracy`,
        `False Positive Rate,${emp.false_positive_rate_percent},%,Accuracy`,
        `Mean Audit Latency,${emp.mean_audit_latency_ms},ms,Performance`,
        `Total Synthetic Records,${emp.total_synthetic_records},records,Inventory`,
        `Total Deletion Requests,${emp.total_deletion_requests},requests,Lifecycle`,
        `Verified Clean Runs,${emp.verified_clean_runs},runs,Outcomes`,
        `Residuals Detected,${emp.residuals_detected_runs},runs,Outcomes`,
      ].join('\n');

      const blob = new Blob([csvHeader + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'voidence_empirical_metrics.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast('success', 'CSV Export Complete', 'Downloaded voidence_empirical_metrics.csv');
    } finally {
      setDownloadingCsv(false);
    }
  };

  const handleDownloadSummaryJson = () => {
    setDownloadingReport(true);
    try {
      const report = {
        platform: 'VOIDENCE Research Prototype',
        generated_at: new Date().toISOString(),
        data_origin: dataSource,
        empirical_measured: emp,
        storage_layer_breakdown: layerBreakdown,
        disclaimer: 'Controlled synthetic evaluation metrics only.',
      };
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'voidence_verification_report.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast('success', 'Report Exported', 'Downloaded voidence_verification_report.json');
    } finally {
      setDownloadingReport(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-void-white tracking-tight">
              Analytics &amp; Reports
            </h1>
            <DataSourceBadge source={dataSource} />
          </div>
          <p className="text-xs sm:text-sm font-sans text-void-subtext mt-1">
            Module 8 &bull; Empirical detection performance, coverage ratios, and exportable audit reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={downloadingCsv}
            icon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />}
            onClick={handleDownloadCsv}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={downloadingReport}
            icon={<FileText className="w-3.5 h-3.5" />}
            onClick={handleDownloadSummaryJson}
          >
            Export Report JSON
          </Button>
        </div>
      </div>

      {/* Benchmark Context Notice */}
      <div className="p-4 rounded-xl bg-void-card border border-void-border surface-hairline space-y-1 text-xs">
        <div className="flex items-center space-x-2 font-mono text-void-white font-semibold">
          <Target className="w-4 h-4 text-emerald-400" />
          <span>EMPIRICAL SYNTHETIC EVALUATION VS. BENCHMARK TARGETS</span>
        </div>
        <p className="font-sans text-void-subtext leading-relaxed">
          Metrics below evaluate probes over our isolated synthetic test corpus. Targets represent research methodology thresholds.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Detection Precision"
          value={`${emp.detection_precision_percent}%`}
          detail="Target >= 99.0%"
          tone="verified"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
        />
        <MetricCard
          label="Detection Recall"
          value={`${emp.detection_recall_percent}%`}
          detail="Target >= 95.0%"
          tone="verified"
          icon={<Target className="w-4 h-4 text-emerald-400" />}
        />
        <MetricCard
          label="False Positive Rate"
          value={`${emp.false_positive_rate_percent}%`}
          detail="Target < 1.00%"
          icon={<AlertTriangle className="w-4 h-4" />}
        />
        <MetricCard
          label="Mean Audit Latency"
          value={`${emp.mean_audit_latency_ms}ms`}
          detail="Across 4 Adapters"
          icon={<Clock className="w-4 h-4" />}
        />
      </div>

      {/* Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title="Empirical Observation vs. Target Benchmark"
          subtitle="Precision, recall, coverage, and probe speed"
        >
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={benchmarkComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#292E35" vertical={false} />
                <XAxis dataKey="metric" stroke="#727985" fontSize={11} tickLine={false} />
                <YAxis stroke="#727985" fontSize={11} domain={[80, 105]} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14171C',
                    borderColor: '#292E35',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'Inter, sans-serif' }} />
                <Bar dataKey="measured" name="Measured (%)" fill="#F5F6F7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Research Target (%)" fill="#727985" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Layer-Specific Erasure Efficacy" subtitle="Probes executed across monitored storage tiers">
          <div className="space-y-3">
            {layerBreakdown.map((item: any) => (
              <div
                key={item.layer}
                className="p-3.5 rounded-lg bg-void-secondary border border-void-border space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    {item.layer === 'CHROMADB_VECTORS' ? (
                      <Cpu className="w-4 h-4 text-rose-400" />
                    ) : item.layer === 'CACHE_FAST_LOOKUP' ? (
                      <HardDrive className="w-4 h-4 text-emerald-400" />
                    ) : item.layer === 'SNAPSHOT_REPLICA' ? (
                      <Layers className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Database className="w-4 h-4 text-emerald-400" />
                    )}
                    <span className="font-mono font-medium text-void-white">{item.layer}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                      item.residuals_found === 0
                        ? 'border-emerald-500/30 text-emerald-400 bg-emerald-950/15'
                        : 'border-rose-500/30 text-rose-400 bg-rose-950/15'
                    }`}
                  >
                    Clean Rate: {item.clean_rate}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-void-muted pt-1">
                  <div>Probes: <span className="text-void-text">{item.probes}</span></div>
                  <div>Residuals: <span className="text-rose-400">{item.residuals_found}</span></div>
                  <div>Verified: <span className="text-emerald-400">{item.verified_clean}</span></div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
