import React from 'react';
import { Loader2, Inbox } from 'lucide-react';

export const LoadingState: React.FC<{ label?: string; rows?: number }> = ({
  label = 'Interrogating storage telemetry...',
  rows = 3,
}) => {
  return (
    <div className="py-10 px-4 flex flex-col items-center justify-center space-y-4">
      <div className="flex items-center space-x-2.5 text-xs font-mono text-void-silver">
        <Loader2 className="w-4 h-4 animate-spin text-void-white" />
        <span>{label}</span>
      </div>
      <div className="w-full max-w-md space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-3 rounded bg-void-surface/80 animate-pulse"
            style={{ width: `${92 - i * 14}%`, marginInline: 'auto' }}
          />
        ))}
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => {
  return (
    <div className="py-12 px-4 text-center flex flex-col items-center justify-center space-y-3">
      <div className="w-11 h-11 rounded-lg bg-void-surface border border-void-border flex items-center justify-center text-void-silver">
        {icon || <Inbox className="w-5 h-5" />}
      </div>
      <div className="space-y-1 max-w-sm">
        <h4 className="font-display font-medium text-sm text-void-white">{title}</h4>
        <p className="text-xs font-sans text-void-subtext leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
};
