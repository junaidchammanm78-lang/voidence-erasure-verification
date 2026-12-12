import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { VOID_EASE } from '../../lib/motion';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-sans font-medium rounded-md transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-void-silver/60 focus-visible:ring-offset-2 focus-visible:ring-offset-void-bg disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-xs sm:text-sm px-4 py-2 gap-2',
    lg: 'text-sm px-5 py-2.5 gap-2.5',
  };

  const variantClasses = {
    primary:
      'bg-void-white text-void-bg hover:bg-void-silver border border-void-white shadow-sm',
    secondary:
      'bg-void-surface hover:bg-void-border/70 text-void-white border border-void-border hover:border-void-silver/40 surface-hairline',
    outline:
      'bg-transparent hover:bg-void-surface/60 text-void-silver hover:text-void-white border border-void-border hover:border-void-silver/50',
    danger:
      'bg-rose-950/30 hover:bg-rose-950/60 text-rose-300 border border-rose-500/30 hover:border-rose-500/60',
    ghost:
      'bg-transparent hover:bg-void-surface/60 text-void-subtext hover:text-void-white border border-transparent',
  };

  return (
    <motion.button
      whileHover={disabled || loading ? undefined : { y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.98, y: 0 }}
      transition={{ duration: 0.14, ease: VOID_EASE }}
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : icon ? (
        <span className="shrink-0 flex items-center">{icon}</span>
      ) : null}
      <span>{children}</span>
      {!loading && rightIcon && <span className="shrink-0 flex items-center">{rightIcon}</span>}
    </motion.button>
  );
};
