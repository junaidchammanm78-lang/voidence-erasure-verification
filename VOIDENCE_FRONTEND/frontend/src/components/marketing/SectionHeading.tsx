import React from 'react';
import { motion } from 'framer-motion';
import { sectionRevealVariants, DEFAULT_VIEWPORT } from '../../lib/motion';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  kicker,
  title,
  description,
  align = 'left',
  className = '',
}) => {
  const alignClasses = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <motion.div
      variants={sectionRevealVariants}
      initial="hidden"
      whileInView="visible"
      viewport={DEFAULT_VIEWPORT}
      className={`flex flex-col space-y-3 max-w-2xl ${alignClasses} ${className}`}
    >
      {kicker && (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-void-card border border-void-border text-[11px] font-mono uppercase tracking-[0.16em] text-void-silver">
          {kicker}
        </span>
      )}
      <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-void-white tracking-tight leading-[1.15]">
        {title}
      </h2>
      {description && (
        <p className="text-sm sm:text-base font-sans text-void-subtext leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
};
