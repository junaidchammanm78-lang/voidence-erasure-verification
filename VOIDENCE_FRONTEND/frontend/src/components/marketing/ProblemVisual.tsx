import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Cpu, HardDrive, Search, Layers, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { sectionRevealVariants, DEFAULT_VIEWPORT, VOID_EASE } from '../../lib/motion';

const DISTRIBUTED_LAYERS = [
  {
    id: 'relational',
    num: '01',
    name: 'Relational Databases',
    tech: 'PostgreSQL / SQLite',
    primaryBehavior: 'Row removed or soft-deleted. Primary SQL returns 0 results.',
    auditFinding: 'VERIFIED',
    residualRisk: false,
    icon: <Database className="w-4 h-4" />,
  },
  {
    id: 'vector',
    num: '02',
    name: 'Vector Databases',
    tech: 'ChromaDB Embeddings',
    primaryBehavior: '1536-dim semantic projection stays indexed unless unlinked.',
    auditFinding: 'RESIDUAL_FOUND',
    residualRisk: true,
    icon: <Cpu className="w-4 h-4" />,
  },
  {
    id: 'cache',
    num: '03',
    name: 'Caches',
    tech: 'Fast-Lookup Buffers',
    primaryBehavior: 'Key-value entry survives until TTL expiry unless explicitly evicted.',
    auditFinding: 'RESIDUAL_FOUND',
    residualRisk: true,
    icon: <HardDrive className="w-4 h-4" />,
  },
  {
    id: 'search',
    num: '04',
    name: 'Search Indexes',
    tech: 'Inverted & RAG Pipelines',
    primaryBehavior: 'Cached document chunks remain retrievable via keyword/semantic lookup.',
    auditFinding: 'INCONCLUSIVE',
    residualRisk: true,
    icon: <Search className="w-4 h-4" />,
  },
  {
    id: 'replica',
    num: '05',
    name: 'Replicas & Backup Simulations',
    tech: 'PITR Snapshots & Sync Nodes',
    primaryBehavior: 'Point-in-time snapshot restore silently re-mounts deleted rows.',
    auditFinding: 'RESIDUAL_FOUND',
    residualRisk: true,
    icon: <Layers className="w-4 h-4" />,
  },
];

export const ProblemVisual: React.FC = () => {
  const [auditMode, setAuditMode] = useState<'PRIMARY_ONLY' | 'VOIDENCE_AUDIT'>('VOIDENCE_AUDIT');

  return (
    <section id="problem" className="py-20 lg:py-28 border-b border-void-border/70 bg-void-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <SectionHeading
            kicker="THE DELETION ILLUSION"
            title="Deleting a record doesn't always remove every trace."
            description="Modern AI applications replicate a single user record across decoupled storage engines. Executing a primary database DELETE creates a false sense of erasure while secondary layers retain recoverable copies."
          />

          {/* Interactive Comparison Switch */}
          <div className="inline-flex p-1 rounded-lg bg-void-card border border-void-border self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setAuditMode('PRIMARY_ONLY')}
              className={`px-3.5 py-2 rounded-md text-xs font-mono transition-colors ${
                auditMode === 'PRIMARY_ONLY'
                  ? 'bg-void-surface text-void-white border border-void-border'
                  : 'text-void-subtext hover:text-void-white border border-transparent'
              }`}
            >
              Primary App Delete Only
            </button>
            <button
              type="button"
              onClick={() => setAuditMode('VOIDENCE_AUDIT')}
              className={`px-3.5 py-2 rounded-md text-xs font-mono transition-colors ${
                auditMode === 'VOIDENCE_AUDIT'
                  ? 'bg-void-white text-void-bg font-medium'
                  : 'text-void-subtext hover:text-void-white'
              }`}
            >
              VOIDENCE Cross-Layer Audit
            </button>
          </div>
        </div>

        {/* Central Data Distribution & Layer Verification Diagram */}
        <motion.div
          variants={sectionRevealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={DEFAULT_VIEWPORT}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left Source: Central Record & Deletion Command */}
          <div className="lg:col-span-4 rounded-xl bg-void-card border border-void-border p-6 flex flex-col justify-between surface-hairline">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-mono text-void-muted">
                <span>ORIGIN EVENT</span>
                <span className="px-2 py-0.5 rounded bg-void-surface border border-void-border text-void-silver">
                  SYN-REC-001
                </span>
              </div>

              <div className="p-4 rounded-lg bg-void-secondary border border-void-border space-y-2">
                <div className="font-mono text-xs text-void-white">
                  DELETE FROM data_records WHERE id = &apos;SYN-REC-001&apos;;
                </div>
                <div className="text-xs font-sans text-void-subtext">
                  Application reports <span className="font-mono text-emerald-400">CONFIRMED_BY_APP</span> after primary relational unlinking.
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-void-muted">
                  Evaluation Perspective
                </div>
                <p className="text-xs sm:text-sm font-sans text-void-subtext leading-relaxed">
                  {auditMode === 'PRIMARY_ONLY'
                    ? 'Without secondary probing, an application assumes total erasure solely because its primary SQL query returns 0 rows.'
                    : 'VOIDENCE independently probes every configured secondary storage tier and exposes where orphaned traces or vectors survive.'}
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-void-border flex items-center justify-between text-xs font-mono">
              <span className="text-void-muted">VERDICT:</span>
              {auditMode === 'PRIMARY_ONLY' ? (
                <span className="text-void-silver flex items-center space-x-1.5">
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>ASSUMED DELETED (UNVERIFIED)</span>
                </span>
              ) : (
                <span className="text-rose-400 flex items-center space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>RESIDUAL EXPOSURE DETECTED</span>
                </span>
              )}
            </div>
          </div>

          {/* Right Targets: 5 Distributed Layers */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {DISTRIBUTED_LAYERS.map((layer) => {
              const showExposed = auditMode === 'VOIDENCE_AUDIT' && layer.residualRisk;
              const isPrimaryBlind = auditMode === 'PRIMARY_ONLY' && layer.id !== 'relational';

              return (
                <motion.div
                  key={layer.id}
                  layout
                  transition={{ duration: 0.25, ease: VOID_EASE }}
                  className={`p-5 rounded-xl border transition-colors duration-200 flex flex-col justify-between ${
                    showExposed
                      ? 'bg-void-card border-rose-500/35'
                      : 'bg-void-card border-void-border'
                  } ${layer.id === 'replica' ? 'sm:col-span-2' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                          showExposed
                            ? 'bg-rose-950/20 border-rose-500/35 text-rose-400'
                            : 'bg-void-surface border-void-border text-void-silver'
                        }`}
                      >
                        {layer.icon}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-mono text-void-muted">{layer.num}</span>
                          <h3 className="font-display font-semibold text-sm text-void-white">
                            {layer.name}
                          </h3>
                        </div>
                        <div className="text-[11px] font-mono text-void-muted">{layer.tech}</div>
                      </div>
                    </div>

                    {/* Layer Outcome Pill */}
                    {isPrimaryBlind ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono border border-void-border bg-void-secondary text-void-muted whitespace-nowrap">
                        NOT INSPECTED
                      </span>
                    ) : layer.auditFinding === 'VERIFIED' ? (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-mono border border-emerald-500/35 bg-emerald-950/20 text-emerald-400 whitespace-nowrap">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>VERIFIED</span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-mono border whitespace-nowrap ${
                          layer.auditFinding === 'INCONCLUSIVE'
                            ? 'border-amber-500/35 bg-amber-950/20 text-amber-400'
                            : 'border-rose-500/35 bg-rose-950/20 text-rose-400'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>{layer.auditFinding}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-sans text-void-subtext mt-3 leading-relaxed">
                    {isPrimaryBlind
                      ? 'Bypassed by primary-only deletion workflows; secondary storage state remains unknown.'
                      : layer.primaryBehavior}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
