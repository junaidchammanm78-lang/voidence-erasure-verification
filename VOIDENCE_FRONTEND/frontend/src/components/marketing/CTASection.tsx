import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock } from 'lucide-react';
import { Button } from '../ui/Button';
import { useRouter } from '../../context/RouterContext';
import { sectionRevealVariants, DEFAULT_VIEWPORT } from '../../lib/motion';

export const CTASection: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <section className="py-20 lg:py-24 bg-void-secondary/50 border-b border-void-border/70 relative overflow-hidden">
      <div className="absolute inset-0 bg-void-dots opacity-30 pointer-events-none" />
      <motion.div
        variants={sectionRevealVariants}
        initial="hidden"
        whileInView="visible"
        viewport={DEFAULT_VIEWPORT}
        className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6"
      >
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-void-card border border-void-border text-[11px] font-mono uppercase tracking-widest text-void-silver">
          VERIFY BEYOND DELETION
        </div>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-void-white tracking-tight">
          Don&apos;t assume deletion. Verify it.
        </h2>
        <p className="text-sm sm:text-base font-sans text-void-subtext max-w-xl mx-auto leading-relaxed">
          Explore a structured approach to cross-layer data erasure verification across relational tables, vector embeddings, caches, and recovery snapshots.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <Button
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => navigate('/platform')}
          >
            Explore VOIDENCE
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon={<Lock className="w-4 h-4 text-void-silver" />}
            onClick={() => navigate('/login')}
          >
            Sign In
          </Button>
        </div>
      </motion.div>
    </section>
  );
};
