import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { Navbar } from '../../components/marketing/Navbar';
import { Footer } from '../../components/marketing/Footer';
import { AnimatedTimeline } from '../../components/marketing/AnimatedTimeline';
import { SectionHeading } from '../../components/marketing/SectionHeading';
import { CTASection } from '../../components/marketing/CTASection';
import { StatusBadge } from '../../components/ui/Badge';
import { VerificationStatus } from '../../types';
import { VOID_EASE, staggerContainer, staggerItem, DEFAULT_VIEWPORT } from '../../lib/motion';

const STATUS_DEFINITIONS: { status: VerificationStatus; meaning: string; caveat: string }[] = [
  {
    status: 'VERIFIED',
    meaning:
      'Target storage layer was actively queried across defined access parameters and no trace of the synthetic record was detectable.',
    caveat: 'Confirms queryable boundary erasure; does not imply physical disk sector wiping.',
  },
  {
    status: 'RESIDUAL_FOUND',
    meaning:
      'Synthetic test record, cache entry, or high-dimensional embedding remained retrievable after primary deletion confirmation.',
    caveat: 'Indicates cross-layer deletion failure or propagation lag requiring remediation.',
  },
  {
    status: 'INCONCLUSIVE',
    meaning:
      'Verification ran, but connectivity timeout, adapter ambiguity, or schema mismatch prevented definitive determination.',
    caveat: 'Requires storage adapter health check and verification re-run.',
  },
  {
    status: 'NOT_TESTED',
    meaning: 'Storage layer is registered in the inventory architecture but excluded from this verification run.',
    caveat: 'Baseline pre-audit state.',
  },
  {
    status: 'NOT_FOUND_IN_TESTED_LAYER',
    meaning: 'Layer returned negative for the record, but original pre-deletion presence could not be verified.',
    caveat: 'Distinguishes "confirmed purged" from "never present in this tier".',
  },
];

const TAXONOMY = [
  {
    level: '01',
    title: 'Logical Deletion (Soft Delete)',
    mechanism: 'Updates status flag (is_active = FALSE) or sets deleted_at timestamp.',
    exposure: 'Payload remains completely intact in database tables, vector indexes, and snapshots.',
  },
  {
    level: '02',
    title: 'Physical Deletion (Hard Delete)',
    mechanism: 'Executes DELETE FROM table WHERE id = ? unlinking row pointers in primary SQL.',
    exposure: 'Secondary caches, Write-Ahead Logs, backups, and ChromaDB embeddings persist unless explicitly purged.',
  },
  {
    level: '03',
    title: 'Cryptographic Erasure',
    mechanism: 'Encrypts data with per-record keys and destroys the decryption key inside KMS.',
    exposure: 'Ciphertext may remain on media, while practical recovery becomes computationally infeasible.',
  },
];

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-void-bg text-void-text flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <section className="relative py-16 lg:py-24 border-b border-void-border/70 bg-void-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: VOID_EASE }}
              className="max-w-3xl space-y-4"
            >
              <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-void-card border border-void-border text-[11px] font-mono uppercase tracking-[0.14em] text-void-silver">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>RESEARCH METHODOLOGY</span>
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-void-white tracking-tight">
                How VOIDENCE verifies deletion outcomes.
              </h1>
              <p className="text-base sm:text-lg font-sans text-void-subtext leading-relaxed">
                A rigorous framework distinguishing application-level deletion claims from cross-layer verification evidence using isolated synthetic test datasets.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Interactive 5-Stage Lifecycle */}
        <AnimatedTimeline />

        {/* Deletion Taxonomy */}
        <section id="taxonomy" className="py-20 border-b border-void-border/70 bg-void-secondary/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <SectionHeading
              kicker="DELETION TAXONOMY"
              title="Not all deletions remove the underlying data."
              description="VOIDENCE differentiates logical unlinking, relational hard deletion, and cryptographic key destruction."
            />

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={DEFAULT_VIEWPORT}
              className="grid grid-cols-1 md:grid-cols-3 gap-5"
            >
              {TAXONOMY.map((item) => (
                <motion.div
                  key={item.level}
                  variants={staggerItem}
                  className="p-6 rounded-xl bg-void-card border border-void-border surface-hairline space-y-4"
                >
                  <span className="text-xs font-mono text-void-muted">TIER {item.level}</span>
                  <h3 className="font-display text-lg font-bold text-void-white">{item.title}</h3>
                  <div className="space-y-2 text-xs font-sans">
                    <div>
                      <span className="font-mono text-[11px] text-void-silver uppercase">Mechanism:</span>
                      <p className="text-void-subtext mt-0.5 leading-relaxed">{item.mechanism}</p>
                    </div>
                    <div className="pt-2 border-t border-void-border/60">
                      <span className="font-mono text-[11px] text-void-silver uppercase">Residual Exposure:</span>
                      <p className="text-void-subtext mt-0.5 leading-relaxed">{item.exposure}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Strict 5 Status System */}
        <section id="statuses" className="py-20 border-b border-void-border/70 bg-void-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <SectionHeading
              kicker="STANDARDIZED OUTCOMES"
              title="Five strict verification statuses."
              description="Every adapter probe and evidence manifest adheres to these formal cybersecurity definitions."
            />

            <div className="divide-y divide-void-border rounded-xl bg-void-card border border-void-border overflow-hidden">
              {STATUS_DEFINITIONS.map((def) => (
                <div
                  key={def.status}
                  className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start hover:bg-void-secondary/50 transition-colors"
                >
                  <div className="md:col-span-3">
                    <StatusBadge status={def.status} />
                  </div>
                  <div className="md:col-span-5 text-xs sm:text-sm font-sans text-void-text leading-relaxed">
                    {def.meaning}
                  </div>
                  <div className="md:col-span-4 text-xs font-mono text-void-muted leading-relaxed">
                    {def.caveat}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Integrity vs Truth Axiom */}
        <section id="integrity" className="py-20 border-b border-void-border/70 bg-void-secondary/40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="p-6 sm:p-8 rounded-xl bg-void-card border border-void-border surface-hairline space-y-4">
              <div className="flex items-center space-x-2.5 text-void-warning font-mono text-xs uppercase tracking-wider font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Cybersecurity Axiom: Integrity vs. Historical Truth</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-void-white">
                A SHA-256 hash guarantees evidence integrity—not physical sector destruction.
              </h3>
              <p className="text-sm font-sans text-void-subtext leading-relaxed">
                Every verification run canonicalizes its JSON findings and computes a 64-character SHA-256 digest. This proves mathematically that the recorded audit manifest has not been modified after observation time. It does not claim physical inspection of unallocated disk blocks or untracked hardware side-channels.
              </p>
            </div>
          </div>
        </section>

        <CTASection />
      </main>
      <Footer />
    </div>
  );
};
