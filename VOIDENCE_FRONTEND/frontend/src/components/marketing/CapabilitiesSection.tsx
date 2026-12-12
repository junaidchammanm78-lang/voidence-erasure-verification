import React from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  Trash2,
  ScanEye,
  SearchCode,
  RotateCcw,
  FileCheck2,
  BarChart3,
  ArrowUpRight,
} from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { useRouter, AppRoute } from '../../context/RouterContext';
import { staggerContainer, staggerItem, DEFAULT_VIEWPORT } from '../../lib/motion';

interface CapabilityItem {
  num: string;
  title: string;
  description: string;
  route: AppRoute;
  icon: React.ReactNode;
  tag: string;
  span?: string;
}

const CAPABILITY_ITEMS: CapabilityItem[] = [
  {
    num: '01',
    title: 'Data Inventory',
    description:
      'Register isolated synthetic test records with sensitivity tiers and multi-layer storage targets so every verification audit starts from a known baseline.',
    route: '/inventory',
    icon: <Database className="w-4 h-4 text-void-white" />,
    tag: 'MODULE 1 • REGISTRY',
  },
  {
    num: '02',
    title: 'Deletion Monitor',
    description:
      'Track deletion requests across REQUESTED, CONFIRMED_BY_APP, and VERIFICATION_COMPLETED states without conflating app confirmation with full erasure.',
    route: '/deletion-requests',
    icon: <Trash2 className="w-4 h-4 text-void-white" />,
    tag: 'MODULE 2 • LIFECYCLE',
  },
  {
    num: '03',
    title: 'Residual Detection',
    description:
      'Interrogate relational tables, ChromaDB high-dimensional collections, and fast lookup caches directly, with one-click remediation purging.',
    route: '/residual-detection',
    icon: <ScanEye className="w-4 h-4 text-void-white" />,
    tag: 'MODULE 3 & 4 • CROSS-LAYER',
    span: 'lg:col-span-2',
  },
  {
    num: '04',
    title: 'Retrieval Path Auditor',
    description:
      'Synthesize adversarial prompts simulating user and RAG queries to catch deleted payloads resurfacing via semantic cosine similarity.',
    route: '/retrieval-audit',
    icon: <SearchCode className="w-4 h-4 text-void-white" />,
    tag: 'MODULE 5 • RAG AUDIT',
  },
  {
    num: '05',
    title: 'Resurrection Detector',
    description:
      'Run non-destructive PITR snapshot restore, replica resync, and index rebuild simulations to test tombstone ledger suppression.',
    route: '/resurrection',
    icon: <RotateCcw className="w-4 h-4 text-void-white" />,
    tag: 'MODULE 6 • TOMBSTONES',
  },
  {
    num: '06',
    title: 'Evidence Centre',
    description:
      'Seal verification payloads with canonical SHA-256 digests, test tamper detection in an educational sandbox, and export compliance bundles.',
    route: '/evidence',
    icon: <FileCheck2 className="w-4 h-4 text-void-white" />,
    tag: 'MODULE 7 • SHA-256',
  },
  {
    num: '07',
    title: 'Analytics and Reports',
    description:
      'Measure empirical detection precision, recall, false positive rate, and probe latency per storage tier with downloadable CSV reports.',
    route: '/analytics',
    icon: <BarChart3 className="w-4 h-4 text-void-white" />,
    tag: 'MODULE 8 • BENCHMARKS',
    span: 'lg:col-span-2',
  },
];

export const CapabilitiesSection: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <section id="capabilities" className="py-20 lg:py-28 border-b border-void-border/70 bg-void-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeading
          kicker="PLATFORM CAPABILITIES"
          title="Seven specialized verification modules."
          description="Each module targets a distinct failure mode of modern distributed AI storage, unified inside a single monochromatic audit console."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={DEFAULT_VIEWPORT}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {CAPABILITY_ITEMS.map((item) => (
            <motion.button
              key={item.num}
              variants={staggerItem}
              type="button"
              onClick={() => navigate(item.route)}
              className={`group text-left p-6 rounded-xl bg-void-card border border-void-border hover:border-void-silver/40 surface-hairline transition-all duration-150 flex flex-col justify-between ${
                item.span || ''
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-9 h-9 rounded-lg bg-void-surface border border-void-border flex items-center justify-center group-hover:border-void-silver/40 transition-colors">
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-mono text-void-muted uppercase tracking-wider">
                      {item.tag}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-void-muted group-hover:text-void-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-display font-semibold text-lg text-void-white tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-sans text-void-subtext leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-5 border-t border-void-border/60 flex items-center justify-between text-[11px] font-mono text-void-silver group-hover:text-void-white transition-colors">
                <span>Launch module</span>
                <span>{item.route}</span>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
