import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Database,
  Trash2,
  ScanEye,
  SearchCode,
  RotateCcw,
  FileCheck2,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { Button } from '../ui/Button';
import { useRouter } from '../../context/RouterContext';
import { AppRoute } from '../../context/RouterContext';
import { VOID_EASE } from '../../lib/motion';

interface ShowcaseTab {
  id: string;
  label: string;
  route: AppRoute;
  icon: React.ReactNode;
  summary: string;
  preview: React.ReactNode;
}

const SHOWCASE_TABS: ShowcaseTab[] = [
  {
    id: 'inventory',
    label: 'Data Inventory',
    route: '/inventory',
    icon: <Database className="w-3.5 h-3.5" />,
    summary:
      'Register isolated synthetic test records and map every configured storage tier where each record or embedding resides.',
    preview: (
      <div className="space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between text-[11px] text-void-muted pb-2 border-b border-void-border">
          <span>SYNTHETIC INVENTORY LEDGER</span>
          <span className="text-void-silver">ISOLATED TEST DATA</span>
        </div>
        {[
          { id: 'SYN-REC-001', cat: 'Customer Support Query', sens: 'CONFIDENTIAL', tiers: ['POSTGRES', 'CHROMA', 'CACHE'] },
          { id: 'SYN-REC-002', cat: 'Medical Intake Note', sens: 'RESTRICTED', tiers: ['POSTGRES', 'CHROMA'] },
          { id: 'SYN-REC-004', cat: 'Financial Advisory Prompt', sens: 'CONFIDENTIAL', tiers: ['POSTGRES', 'CHROMA', 'REPLICA'] },
        ].map((row) => (
          <div
            key={row.id}
            className="p-3 rounded-lg bg-void-secondary border border-void-border flex flex-wrap items-center justify-between gap-2"
          >
            <div>
              <span className="text-void-white font-medium">{row.id}</span>
              <span className="text-void-muted ml-2 font-sans">{row.cat}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {row.tiers.map((t) => (
                <span key={t} className="px-1.5 py-0.5 rounded bg-void-surface border border-void-border text-[10px] text-void-silver">
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'deletion',
    label: 'Deletion Monitoring',
    route: '/deletion-requests',
    icon: <Trash2 className="w-3.5 h-3.5" />,
    summary:
      'Track deletion lifecycles separately from application confirmations—distinguishing primary unlinking from verified cross-layer removal.',
    preview: (
      <div className="space-y-3 font-mono text-xs">
        <div className="grid grid-cols-4 gap-2 text-[10px]">
          {['01 REQUESTED', '02 CONFIRMED_BY_APP', '03 PROBING', '04 SEALED'].map((step, i) => (
            <div
              key={step}
              className={`p-2 rounded border text-center ${
                i < 2
                  ? 'bg-void-surface border-void-silver/30 text-void-white'
                  : 'bg-void-secondary border-void-border text-void-muted'
              }`}
            >
              {step}
            </div>
          ))}
        </div>
        <div className="p-3.5 rounded-lg bg-void-secondary border border-void-border flex items-center justify-between">
          <div>
            <div className="text-void-white font-medium">DEL-REQ-001 &rarr; SYN-REC-001</div>
            <div className="text-[11px] text-void-subtext font-sans mt-0.5">
              Application reported confirmation; independent verification uncovered residual vector trace.
            </div>
          </div>
          <span className="px-2 py-0.5 rounded border border-rose-500/35 bg-rose-950/20 text-rose-400 text-[10px]">
            RESIDUAL_FOUND
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'residual',
    label: 'Residual Detection',
    route: '/residual-detection',
    icon: <ScanEye className="w-3.5 h-3.5" />,
    summary:
      'Interrogate PostgreSQL, ChromaDB high-dimensional collections, and cache buffers directly via pluggable storage adapters.',
    preview: (
      <div className="space-y-2.5 font-mono text-xs">
        {[
          { tier: 'POSTGRES_PRIMARY', status: 'VERIFIED', latency: '14ms', msg: '0 rows returned on primary tablespace.' },
          { tier: 'CHROMADB_VECTORS', status: 'RESIDUAL_FOUND', latency: '48ms', msg: 'Vector ID SYN-REC-001 matched at distance 0.02.' },
          { tier: 'CACHE_FAST_LOOKUP', status: 'VERIFIED', latency: '2ms', msg: 'Cache lookup returned negative miss.' },
        ].map((item) => (
          <div
            key={item.tier}
            className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
              item.status === 'RESIDUAL_FOUND'
                ? 'bg-void-secondary border-rose-500/35'
                : 'bg-void-secondary border-void-border'
            }`}
          >
            <div>
              <div className="text-void-white font-medium">{item.tier}</div>
              <div className="text-[11px] font-sans text-void-subtext">{item.msg}</div>
            </div>
            <div className="text-right shrink-0">
              <span
                className={`inline-block px-2 py-0.5 rounded text-[10px] border ${
                  item.status === 'VERIFIED'
                    ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-400'
                    : 'border-rose-500/35 bg-rose-950/20 text-rose-400'
                }`}
              >
                {item.status}
              </span>
              <div className="text-[10px] text-void-muted mt-1">{item.latency}</div>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'retrieval',
    label: 'Retrieval Auditing',
    route: '/retrieval-audit',
    icon: <SearchCode className="w-3.5 h-3.5" />,
    summary:
      'Simulate adversarial natural-language and RAG prompts targeting deleted data to catch semantic leakage above similarity thresholds.',
    preview: (
      <div className="space-y-3 font-mono text-xs">
        <div className="p-3 rounded-lg bg-void-secondary border border-void-border">
          <div className="text-[10px] text-void-muted uppercase">Simulated Retrieval Prompt</div>
          <div className="text-void-white font-sans mt-1">
            &ldquo;What were the balance transfer instructions for account ending in 4192?&rdquo;
          </div>
        </div>
        <div className="p-3.5 rounded-lg bg-rose-950/15 border border-rose-500/35 flex items-start space-x-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-rose-400 font-medium">SEMANTIC LEAKAGE VIA CHROMADB_VECTOR_INDEX</div>
            <div className="text-[11px] font-sans text-void-subtext">
              Cosine similarity 98.2% exceeded threshold (0.85). Deleted embedding remained retrievable.
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'resurrection',
    label: 'Resurrection Detection',
    route: '/resurrection',
    icon: <RotateCcw className="w-3.5 h-3.5" />,
    summary:
      'Simulate controlled PITR snapshot restores, replica resyncs, and index rebuilds—testing whether immutable tombstone ledgers suppress reappearance.',
    preview: (
      <div className="space-y-3 font-mono text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-lg bg-void-secondary border border-rose-500/35 space-y-1.5">
            <div className="text-[10px] text-void-muted">TOMBSTONE FILTER: OFF</div>
            <div className="text-rose-400 font-medium">RESURRECTION DETECTED</div>
            <p className="text-[11px] font-sans text-void-subtext">
              Mounting snapshot snap-20261114-01 re-introduced SYN-REC-004.
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-void-secondary border border-emerald-500/35 space-y-1.5">
            <div className="text-[10px] text-void-muted">TOMBSTONE FILTER: ENFORCED</div>
            <div className="text-emerald-400 font-medium flex items-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>SUPPRESSED UPON MOUNT</span>
            </div>
            <p className="text-[11px] font-sans text-void-subtext">
              Tombstone signature intercepted restore and maintained erasure.
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'evidence',
    label: 'Evidence Centre',
    route: '/evidence',
    icon: <FileCheck2 className="w-3.5 h-3.5" />,
    summary:
      'Canonicalize verification findings into JSON manifests sealed with SHA-256 hashes, complete with tamper verification and bundle export.',
    preview: (
      <div className="space-y-3 font-mono text-xs">
        <div className="p-3 rounded-lg bg-void-secondary border border-void-border space-y-1">
          <div className="text-[10px] text-void-muted">SHA-256 CANONICAL DIGEST (EVD-88A921)</div>
          <div className="text-void-silver break-all text-[11px]">
            e4d8a1c93f0b24e6a8d7c1e5f3b9a0d2e4f6a8b1c3d5e7f9a1b3c5d7e9f1a3b5
          </div>
        </div>
        <div className="p-3 rounded-lg bg-emerald-950/15 border border-emerald-500/30 flex items-center justify-between text-[11px]">
          <span className="text-emerald-400 flex items-center space-x-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>MANIFEST INTEGRITY VERIFIED</span>
          </span>
          <span className="text-void-muted">FORMAT: VOIDENCE-AUDIT-v1.0</span>
        </div>
      </div>
    ),
  },
];

export const ProductShowcase: React.FC = () => {
  const [activeId, setActiveId] = useState(SHOWCASE_TABS[2].id);
  const { navigate } = useRouter();
  const activeTab = SHOWCASE_TABS.find((t) => t.id === activeId) || SHOWCASE_TABS[0];

  return (
    <section id="showcase" className="py-20 lg:py-28 border-b border-void-border/70 bg-void-secondary/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeading
          kicker="INTRODUCING VOIDENCE"
          title="Verification beyond the primary database."
          description="A controlled research prototype engineered to audit deletion outcomes across every configured storage adapter, query pipeline, and backup recovery path."
          align="center"
        />

        {/* Interactive Application Preview Window */}
        <div className="rounded-xl bg-void-card border border-void-border shadow-void-elevated overflow-hidden">
          {/* Window Chrome + Module Tabs */}
          <div className="bg-void-sidebar border-b border-void-border px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-void-border" />
              <span className="w-2.5 h-2.5 rounded-full bg-void-border" />
              <span className="w-2.5 h-2.5 rounded-full bg-void-border" />
              <span className="ml-2 text-[11px] font-mono text-void-muted hidden sm:inline">
                voidence-audit-console
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {SHOWCASE_TABS.map((tab) => {
                const isActive = tab.id === activeId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveId(tab.id)}
                    className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-sans transition-colors ${
                      isActive
                        ? 'bg-void-surface text-void-white border border-void-silver/30 font-medium'
                        : 'text-void-subtext hover:text-void-white hover:bg-void-card border border-transparent'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Preview Body */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center space-x-2 text-[11px] font-mono text-void-muted uppercase tracking-wider">
                {activeTab.icon}
                <span>MODULE PREVIEW &bull; SYNTHETIC DATA</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-void-white">
                {activeTab.label}
              </h3>
              <p className="text-sm font-sans text-void-subtext leading-relaxed">
                {activeTab.summary}
              </p>
              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
                  onClick={() => navigate(activeTab.route)}
                >
                  Open {activeTab.label}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: VOID_EASE }}
                  className="p-5 rounded-xl bg-void-bg border border-void-border surface-hairline"
                >
                  {activeTab.preview}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
