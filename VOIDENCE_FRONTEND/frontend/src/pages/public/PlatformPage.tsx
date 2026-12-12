import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Cpu, HardDrive, Layers, ArrowRight, ShieldCheck, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { Navbar } from '../../components/marketing/Navbar';
import { Footer } from '../../components/marketing/Footer';
import { SectionHeading } from '../../components/marketing/SectionHeading';
import { ProductShowcase } from '../../components/marketing/ProductShowcase';
import { CTASection } from '../../components/marketing/CTASection';
import { Button } from '../../components/ui/Button';
import { useRouter } from '../../context/RouterContext';
import { VOID_EASE, staggerContainer, staggerItem, DEFAULT_VIEWPORT } from '../../lib/motion';

const ADAPTERS = [
  {
    id: 'postgres',
    name: 'Relational Storage Adapter',
    target: 'PostgreSQL / SQLite',
    role: 'Primary Tablespace Verification',
    summary:
      'Queries relational records directly via SQLAlchemy ORM to confirm whether primary rows were hard-deleted or left soft-deleted.',
    checks: ['Primary key lookup verification', 'Soft-delete flag inspection (is_active / deleted_at)', 'Deterministic query latency measurement'],
    icon: <Database className="w-5 h-5 text-emerald-400" />,
  },
  {
    id: 'chromadb',
    name: 'Vector Storage Adapter',
    target: 'ChromaDB (1536-dim)',
    role: 'High-Dimensional Embedding Auditing',
    summary:
      'Inspects vector collections and runs semantic cosine-distance queries to detect orphaned embeddings left behind after SQL unlinking.',
    checks: ['Direct collection ID interrogation', 'Cosine similarity threshold checks', 'On-demand vector unlinking remediation'],
    icon: <Cpu className="w-5 h-5 text-void-silver" />,
  },
  {
    id: 'cache',
    name: 'Fast Cache Adapter',
    target: 'In-Memory Key-Value Buffer',
    role: 'TTL & Key Invalidation Auditing',
    summary:
      'Probes active cache keys for residual payload strings that survive primary database removal prior to TTL expiration.',
    checks: ['Direct cache key existence probe', 'Sub-5ms lookup telemetry', 'Immediate cache key eviction verification'],
    icon: <HardDrive className="w-5 h-5 text-void-silver" />,
  },
  {
    id: 'replica',
    name: 'Snapshot & Replica Simulator',
    target: 'Controlled PITR Staging',
    role: 'Resurrection & Tombstone Testing',
    summary:
      'Models historical snapshot mounts and asynchronous replica syncs in software isolation to verify tombstone suppression filters.',
    checks: ['Point-in-Time Restore (PITR) simulation', 'Replica propagation jitter scenarios', 'Immutable tombstone ledger interception'],
    icon: <Layers className="w-5 h-5 text-void-silver" />,
  },
];

export const PlatformPage: React.FC = () => {
  const { navigate } = useRouter();
  const [selectedAdapter, setSelectedAdapter] = useState(ADAPTERS[0].id);
  const currentAdapter = ADAPTERS.find((a) => a.id === selectedAdapter) || ADAPTERS[0];

  return (
    <div className="min-h-screen bg-void-bg text-void-text flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Platform Header */}
        <section className="relative py-16 lg:py-24 border-b border-void-border/70 bg-void-bg overflow-hidden">
          <div className="absolute inset-0 bg-void-grid opacity-20 pointer-events-none" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: VOID_EASE }}
              className="max-w-3xl space-y-5"
            >
              <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-void-card border border-void-border text-[11px] font-mono uppercase tracking-[0.14em] text-void-silver">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>PLATFORM ARCHITECTURE OVERVIEW</span>
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-void-white tracking-tight leading-[1.1]">
                Independent verification engineered for distributed AI storage.
              </h1>
              <p className="text-base sm:text-lg font-sans text-void-subtext leading-relaxed">
                VOIDENCE decouples deletion verification from the primary application. Instead of trusting a single delete response, pluggable adapters interrogate each storage layer independently.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => navigate('/dashboard')}
                >
                  Open Verification Console
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/how-it-works')}
                >
                  Read Methodology
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Pluggable Storage Adapter Explorer */}
        <section className="py-20 border-b border-void-border/70 bg-void-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <SectionHeading
              kicker="STORAGE ADAPTER LAYER"
              title="Four pluggable verification adapters."
              description="Each adapter implements standardized probing, metadata capture, and non-destructive verification contracts."
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={DEFAULT_VIEWPORT}
                className="lg:col-span-5 space-y-3"
              >
                {ADAPTERS.map((adapter) => {
                  const isActive = adapter.id === selectedAdapter;
                  return (
                    <motion.button
                      key={adapter.id}
                      variants={staggerItem}
                      type="button"
                      onClick={() => setSelectedAdapter(adapter.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-void-surface border-void-silver/45 shadow-void-card'
                          : 'bg-void-card border-void-border hover:border-void-silver/25'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-void-secondary border border-void-border flex items-center justify-center shrink-0">
                          {adapter.icon}
                        </div>
                        <div>
                          <div className="font-display font-semibold text-sm text-void-white">
                            {adapter.name}
                          </div>
                          <div className="text-[11px] font-mono text-void-muted">{adapter.target}</div>
                        </div>
                      </div>
                      <ArrowUpRight className={`w-4 h-4 shrink-0 ${isActive ? 'text-void-white' : 'text-void-muted'}`} />
                    </motion.button>
                  );
                })}
              </motion.div>

              <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-void-card border border-void-border surface-hairline space-y-6">
                <div className="flex items-center justify-between border-b border-void-border pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 rounded-lg bg-void-surface border border-void-border flex items-center justify-center">
                      {currentAdapter.icon}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-void-white">
                        {currentAdapter.name}
                      </h3>
                      <div className="text-xs font-mono text-void-silver">{currentAdapter.role}</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-void-secondary border border-void-border text-[11px] font-mono text-void-subtext">
                    {currentAdapter.target}
                  </span>
                </div>

                <p className="text-sm font-sans text-void-subtext leading-relaxed">
                  {currentAdapter.summary}
                </p>

                <div className="space-y-2.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-void-muted">
                    Verification Capabilities
                  </div>
                  {currentAdapter.checks.map((chk) => (
                    <div
                      key={chk}
                      className="p-3 rounded-lg bg-void-secondary border border-void-border flex items-center space-x-2.5 text-xs font-sans text-void-text"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{chk}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <ProductShowcase />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};
