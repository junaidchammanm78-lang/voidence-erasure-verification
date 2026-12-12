import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  hoverable?: boolean;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  subtitle,
  headerAction,
  hoverable = false,
  noPadding = false,
}) => {
  return (
    <div
      className={`bg-void-card border border-void-border rounded-lg shadow-void-card surface-hairline ${
        hoverable ? 'transition-colors duration-200 hover:border-void-silver/30 hover:bg-void-card/90' : ''
      } ${className}`}
    >
      {(title || headerAction) && (
        <div className="px-5 py-4 border-b border-void-border/80 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            {title && <h3 className="font-display font-semibold text-sm text-void-white tracking-tight">{title}</h3>}
            {subtitle && <p className="text-xs font-sans text-void-subtext mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </div>
  );
};
