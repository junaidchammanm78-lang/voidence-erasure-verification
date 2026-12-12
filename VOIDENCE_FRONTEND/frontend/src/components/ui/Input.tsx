import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightElement,
  className = '',
  disabled,
  ...props
}) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-mono font-medium text-void-subtext">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3 text-void-muted pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          disabled={disabled}
          className={`w-full bg-void-secondary border ${
            error ? 'border-rose-500/80 focus:border-rose-500' : 'border-void-border focus:border-void-silver'
          } rounded px-3.5 py-2 text-xs font-mono text-void-text placeholder-void-muted transition-colors focus:outline-none focus:ring-1 ${
            error ? 'focus:ring-rose-500/20' : 'focus:ring-void-silver/20'
          } ${leftIcon ? 'pl-9' : ''} ${rightElement ? 'pr-10' : ''} ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 flex items-center text-void-muted">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="text-[11px] font-mono text-rose-400 mt-1">{error}</p>}
      {helperText && !error && <p className="text-[11px] font-mono text-void-muted mt-1">{helperText}</p>}
    </div>
  );
};
