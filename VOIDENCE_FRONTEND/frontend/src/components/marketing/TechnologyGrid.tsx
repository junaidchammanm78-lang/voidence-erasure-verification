import React from 'react';
import { motion } from 'framer-motion';
import { SectionHeading } from './SectionHeading';
import { staggerContainer, staggerItem, DEFAULT_VIEWPORT } from '../../lib/motion';

const TECH_STACK = [
  {
    name: 'React',
    role: 'Component Interface',
    detail: 'React 18 modular UI architecture powering the public portal and audit console.',
  },
  {
    name: 'TypeScript',
    role: 'Type-Safe Contracts',
    detail: 'Strict interface guarantees matching Pydantic schemas and verification states.',
  },
  {
    name: 'Python',
    role: 'Verification Core',
    detail: 'Backend orchestration, cosine math evaluation, and synthetic test execution.',
  },
  {
    name: 'FastAPI',
    role: 'REST API Gateway',
    detail: 'High-speed typed endpoints with security headers and OpenAPI specification.',
  },
  {
    name: 'PostgreSQL',
    role: 'Relational Storage',
    detail: 'Primary SQL record tracking via SQLAlchemy ORM (with SQLite local dev mode).',
  },
  {
    name: 'ChromaDB',
    role: 'Vector Index Layer',
    detail: '1536-dim embedding storage and similarity residual detection adapter.',
  },
  {
    name: 'SHA-256',
    role: 'Evidence Integrity',
    detail: 'Canonical JSON cryptographic hashing ensuring tamper-evident audit manifests.',
  },
];

export const TechnologyGrid: React.FC = () => {
  return (
    <section id="technology" className="py-20 lg:py-28 border-b border-void-border/70 bg-void-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeading
          kicker="IMPLEMENTED ARCHITECTURE"
          title="Built on transparent, verifiable engineering."
          description="Every technology listed below is actively wired inside the VOIDENCE codebase—no planned placeholders or inflated claims."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={DEFAULT_VIEWPORT}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {TECH_STACK.map((tech) => (
            <motion.div
              key={tech.name}
              variants={staggerItem}
              className="p-5 rounded-xl bg-void-card border border-void-border surface-hairline space-y-2 hover:border-void-silver/30 transition-colors"
            >
              <div className="text-[10px] font-mono uppercase tracking-wider text-void-muted">
                {tech.role}
              </div>
              <div className="font-display font-bold text-lg text-void-white">{tech.name}</div>
              <p className="text-xs font-sans text-void-subtext leading-relaxed">{tech.detail}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
