import React from 'react';
import { motion } from 'framer-motion';
import { Layers, ScanEye, SearchCode, RotateCcw, FileCheck2 } from 'lucide-react';
import { staggerContainer, staggerItem, DEFAULT_VIEWPORT } from '../../lib/motion';

const CAPABILITIES = [
  {
    title: 'Cross-Layer Verification',
    desc: 'Independent probes across primary and auxiliary stores.',
    icon: <Layers className="w-4 h-4 text-void-silver" />,
  },
  {
    title: 'Residual Data Detection',
    desc: 'Exposes orphaned vectors and unexpired cache entries.',
    icon: <ScanEye className="w-4 h-4 text-void-silver" />,
  },
  {
    title: 'Retrieval Path Auditing',
    desc: 'Tests query and RAG pipelines for indirect disclosure.',
    icon: <SearchCode className="w-4 h-4 text-void-silver" />,
  },
  {
    title: 'Resurrection Detection',
    desc: 'Models snapshot restore and replica sync reappearance.',
    icon: <RotateCcw className="w-4 h-4 text-void-silver" />,
  },
  {
    title: 'Evidence Integrity',
    desc: 'Tamper-evident SHA-256 verification manifests.',
    icon: <FileCheck2 className="w-4 h-4 text-void-silver" />,
  },
];

export const CapabilityStrip: React.FC = () => {
  return (
    <section className="bg-void-secondary border-b border-void-border">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={DEFAULT_VIEWPORT}
        className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-void-border"
      >
        {CAPABILITIES.map((cap) => (
          <motion.div
            key={cap.title}
            variants={staggerItem}
            className="px-6 py-6 flex flex-col space-y-2 hover:bg-void-card/50 transition-colors duration-150"
          >
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded bg-void-card border border-void-border flex items-center justify-center shrink-0">
                {cap.icon}
              </div>
              <h3 className="font-display font-semibold text-sm text-void-white tracking-tight">
                {cap.title}
              </h3>
            </div>
            <p className="text-xs font-sans text-void-subtext leading-relaxed">
              {cap.desc}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};
