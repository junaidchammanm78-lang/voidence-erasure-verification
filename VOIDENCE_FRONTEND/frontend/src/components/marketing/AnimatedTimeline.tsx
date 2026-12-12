import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Trash2, ScanEye, SearchCode, FileCheck2 } from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { VOID_EASE } from '../../lib/motion';

const STEPS = [
  {
    num: '01',
    title: 'Register',
    short: 'Register synthetic test records.',
    detail:
      'Create or seed isolated synthetic test records and define their placement targets across PostgreSQL, ChromaDB vector collections, cache buffers, and backup snapshots.',
    icon: <Database className="w-4 h-4" />,
    artifact: 'SYN-REC-001 mapped to 3 storage tiers',
  },
  {
    num: '02',
    title: 'Request',
    short: 'Create a controlled deletion request.',
    detail:
      'Issue a formal deletion lifecycle ticket (DEL-REQ-*) and track when the primary application confirms row removal without blindly trusting that confirmation.',
    icon: <Trash2 className="w-4 h-4" />,
    artifact: 'Lifecycle transition: REQUESTED -> CONFIRMED_BY_APP',
  },
  {
    num: '03',
    title: 'Inspect',
    short: 'Inspect configured storage layers.',
    detail:
      'Execute pluggable verification probes against relational tables, high-dimensional vector indices, and in-memory caches while capturing per-layer response latencies.',
    icon: <ScanEye className="w-4 h-4" />,
    artifact: 'Adapter probe matrix: VERIFIED vs RESIDUAL_FOUND',
  },
  {
    num: '04',
    title: 'Verify',
    short: 'Test configured retrieval paths and controlled reappearance scenarios.',
    detail:
      'Launch adversarial natural-language queries against RAG retrieval pipelines and run non-destructive PITR snapshot restore simulations with or without tombstone filters.',
    icon: <SearchCode className="w-4 h-4" />,
    artifact: 'Cosine similarity leakage & resurrection checks',
  },
  {
    num: '05',
    title: 'Report',
    short: 'Generate evidence-backed verification results.',
    detail:
      'Canonicalize audit outcomes into immutable JSON manifests hashed with SHA-256 and compute empirical precision, recall, latency, and coverage analytics.',
    icon: <FileCheck2 className="w-4 h-4" />,
    artifact: 'SHA-256 tamper-evident manifest & CSV report',
  },
];

export const AnimatedTimeline: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = STEPS[activeIndex];

  return (
    <section id="how-it-works" className="py-20 lg:py-28 border-b border-void-border/70 bg-void-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeading
          kicker="HOW IT WORKS"
          title="Five controlled stages from deletion to verification."
          description="Select any stage below to inspect how VOIDENCE moves beyond primary database confirmations to gather cross-layer proof."
        />

        {/* Connected Horizontal Step Selector */}
        <div className="relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-7 left-10 right-10 h-px bg-void-border" />
          <motion.div
            className="hidden lg:block absolute top-7 left-10 h-px bg-void-silver"
            initial={false}
            animate={{ width: `${(activeIndex / (STEPS.length - 1)) * 88}%` }}
            transition={{ duration: 0.3, ease: VOID_EASE }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 relative z-10">
            {STEPS.map((step, idx) => {
              const isSelected = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-left p-5 rounded-xl border transition-all duration-150 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-void-surface border-void-silver/50 shadow-void-card'
                      : 'bg-void-card border-void-border hover:border-void-silver/25'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center border font-mono text-xs transition-colors ${
                        isSelected
                          ? 'bg-void-white text-void-bg border-void-white font-semibold'
                          : isPast
                          ? 'bg-void-surface text-emerald-400 border-emerald-500/35'
                          : 'bg-void-secondary text-void-silver border-void-border'
                      }`}
                    >
                      {step.num}
                    </span>
                    <span className={isSelected ? 'text-void-white' : 'text-void-muted'}>
                      {step.icon}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base text-void-white">
                      {step.title}
                    </h3>
                    <p className="text-xs font-sans text-void-subtext mt-1 leading-relaxed">
                      {step.short}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Detail Inspector */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep.num}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: VOID_EASE }}
            className="p-6 sm:p-8 rounded-xl bg-void-card border border-void-border surface-hairline flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-mono text-void-silver uppercase tracking-wider">
                STAGE {activeStep.num} &mdash; {activeStep.title}
              </div>
              <p className="text-sm sm:text-base font-sans text-void-text leading-relaxed">
                {activeStep.detail}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-void-secondary border border-void-border font-mono text-xs shrink-0 md:w-80">
              <div className="text-[10px] text-void-muted uppercase mb-1">Generated Verification Output</div>
              <div className="text-emerald-400">{activeStep.artifact}</div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
