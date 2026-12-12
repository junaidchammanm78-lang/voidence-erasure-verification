import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, Layers, ShieldAlert, Lock, Database, Radio } from 'lucide-react';
import { VerificationStatus, SensitivityLevel, StorageLayer, DeletionStatus } from '../../types';
import { DataSourceOrigin } from '../../services/api';

export const StatusBadge: React.FC<{ status: VerificationStatus | string; showIcon?: boolean }> = ({
  status,
  showIcon = true,
}) => {
  const configs: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    VERIFIED: {
      label: 'VERIFIED',
      color: 'border-emerald-500/35 text-emerald-400 bg-emerald-950/20',
      icon: <CheckCircle2 className="w-3 h-3 text-emerald-400" />,
    },
    RESIDUAL_FOUND: {
      label: 'RESIDUAL_FOUND',
      color: 'border-rose-500/35 text-rose-400 bg-rose-950/20',
      icon: <XCircle className="w-3 h-3 text-rose-400" />,
    },
    INCONCLUSIVE: {
      label: 'INCONCLUSIVE',
      color: 'border-amber-500/35 text-amber-400 bg-amber-950/20',
      icon: <AlertTriangle className="w-3 h-3 text-amber-400" />,
    },
    NOT_TESTED: {
      label: 'NOT_TESTED',
      color: 'border-void-border text-void-subtext bg-void-surface',
      icon: <HelpCircle className="w-3 h-3 text-void-subtext" />,
    },
    NOT_FOUND_IN_TESTED_LAYER: {
      label: 'NOT_FOUND_IN_LAYER',
      color: 'border-void-border text-void-silver bg-void-card',
      icon: <Layers className="w-3 h-3 text-void-silver" />,
    },
  };

  const config = configs[status] || configs.NOT_TESTED;

  return (
    <span
      className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded text-[11px] font-mono border font-medium whitespace-nowrap ${config.color}`}
    >
      {showIcon && <span className="shrink-0">{config.icon}</span>}
      <span>{config.label}</span>
    </span>
  );
};

export const SensitivityBadge: React.FC<{ level: SensitivityLevel }> = ({ level }) => {
  const configs: Record<SensitivityLevel, { color: string; icon?: React.ReactNode }> = {
    PUBLIC: { color: 'border-void-border text-void-subtext bg-void-surface' },
    INTERNAL: { color: 'border-void-border text-void-silver bg-void-card' },
    CONFIDENTIAL: {
      color: 'border-amber-500/30 text-amber-400 bg-amber-950/15',
      icon: <Lock className="w-2.5 h-2.5 mr-1" />,
    },
    RESTRICTED: {
      color: 'border-rose-500/30 text-rose-400 bg-rose-950/15',
      icon: <ShieldAlert className="w-2.5 h-2.5 mr-1" />,
    },
  };

  const config = configs[level] || configs.INTERNAL;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono border uppercase tracking-wider whitespace-nowrap ${config.color}`}
    >
      {config.icon}
      <span>{level}</span>
    </span>
  );
};

export const StorageLayerBadge: React.FC<{ layer: StorageLayer | string }> = ({ layer }) => {
  return (
    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-mono border border-void-border text-void-silver bg-void-surface whitespace-nowrap">
      <Database className="w-2.5 h-2.5 text-void-muted" />
      <span>{layer.replace(/_/g, ' ')}</span>
    </span>
  );
};

export const DeletionStatusBadge: React.FC<{ status: DeletionStatus | string }> = ({ status }) => {
  const isConfirmed = status === 'CONFIRMED_BY_APP' || status === 'VERIFICATION_COMPLETED';
  const isPending = status === 'REQUESTED' || status === 'PROCESSING' || status === 'VERIFICATION_PENDING';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono border whitespace-nowrap ${
        isConfirmed
          ? 'border-emerald-500/30 text-emerald-400 bg-emerald-950/15'
          : isPending
          ? 'border-amber-500/30 text-amber-400 bg-amber-950/15'
          : 'border-rose-500/30 text-rose-400 bg-rose-950/15'
      }`}
    >
      {status}
    </span>
  );
};

export const DataSourceBadge: React.FC<{ source: DataSourceOrigin }> = ({ source }) => {
  const isLive = source === 'BACKEND_LIVE';
  return (
    <span
      className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded text-[10px] font-mono border uppercase tracking-wider whitespace-nowrap ${
        isLive
          ? 'border-emerald-500/30 text-emerald-400 bg-emerald-950/15'
          : 'border-amber-500/30 text-amber-300 bg-amber-950/15'
      }`}
      title={
        isLive
          ? 'Connected to live FastAPI backend at localhost:8000'
          : 'Backend unreachable — displaying isolated local test data'
      }
    >
      <Radio className="w-2.5 h-2.5 shrink-0" />
      <span>{isLive ? 'LIVE BACKEND API' : 'LOCAL TEST DATA'}</span>
    </span>
  );
};
