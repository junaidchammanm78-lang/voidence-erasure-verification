import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { VShieldVisual } from './VShieldVisual';
import { useRouter } from '../../context/RouterContext';
import { VOID_EASE } from '../../lib/motion';

export const Hero: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <section className="relative overflow-hidden border-b border-void-border/70">
      {/* Restrained Atmospheric Background */}
      <div className="absolute inset-0 bg-void-grid opacity-20 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(200, 205, 212, 0.06) 0%, rgba(8, 9, 11, 0) 100%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Narrative & Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: VOID_EASE }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Supporting Kicker Label */}
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-void-card border border-void-border text-[11px] font-mono tracking-[0.14em] text-void-silver uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>AI DATA ERASURE VERIFICATION PLATFORM</span>
            </div>

            {/* Headings */}
            <div className="space-y-2">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-void-white tracking-tight leading-[1.06]">
                DELETION IS NOT PROOF.
              </h1>
              <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-void-silver tracking-tight">
                Verify what remains.
              </p>
            </div>

            {/* Description */}
            <p className="text-base sm:text-lg font-sans text-void-subtext leading-relaxed max-w-2xl">
              VOIDENCE investigates data deletion outcomes across distributed storage layers and AI retrieval paths, helping organisations identify residual exposure through controlled, evidence-backed verification.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => navigate('/platform')}
              >
                Explore the Platform
              </Button>
              <Button
                variant="secondary"
                size="lg"
                rightIcon={<ChevronRight className="w-4 h-4 text-void-subtext" />}
                onClick={() => navigate('/dashboard')}
              >
                Access Dashboard
              </Button>
            </div>

            {/* Restrained Technical Descriptor Strip */}
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-void-muted">
              <span>VERIFY BEYOND DELETION.</span>
              <span className="hidden sm:inline text-void-border">|</span>
              <span>Non-Destructive Cross-Layer Audits</span>
              <span className="hidden sm:inline text-void-border">|</span>
              <span>SHA-256 Evidence Manifests</span>
            </div>
          </motion.div>

          {/* Right Column: Original Geometric V-Shield & Layered Visual */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: VOID_EASE, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <VShieldVisual />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
