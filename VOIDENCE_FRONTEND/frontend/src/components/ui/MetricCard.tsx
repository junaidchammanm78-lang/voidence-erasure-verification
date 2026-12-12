import React from 'react';
import { motion } from 'framer-motion';
import { VOID_EASE } from '../../lib/motion';

interface MetricCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'verified' | 'residual' | 'warning';
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  detail,
  icon,
  tone = 'default',
  className = '',
}) => {
  const toneClasses = {
    default: 'border-void-border hover:border-void-silver/30',
    verified: 'border-emerald-500/25 hover:border-emerald-500/45',
    residual: 'border-rose-500/30 hover:border-rose-500/50',
    warning: 'border-amber-500/25 hover:border-amber-500/45',
  };

  const valueClasses = {
    default: 'text-void-white',
    verified: 'text-emerald-400',
    residual: 'text-rose-400',
    warning: 'text-amber-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: VOID_EASE }}
      className={`p-4 rounded-lg bg-void-card border surface-hairline shadow-void-card transition-colors duration-200 ${toneClasses[tone]} ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-void-muted truncate">
          {label}
        </span>
        {icon && <span className="shrink-0 text-void-subtext">{icon}</span>}
      </div>
      <div className={`font-display text-2xl sm:text-3xl font-bold tracking-tight mt-2 ${valueClasses[tone]}`}>
        {value}
      </div>
      {detail && <div className="text-[11px] font-mono text-void-subtext mt-1 truncate">{detail}</div>}
    </motion.div>
  );
};
