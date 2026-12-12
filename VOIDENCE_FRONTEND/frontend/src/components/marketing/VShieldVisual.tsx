import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, Cpu, HardDrive, Layers, CheckCircle2, AlertCircle } from 'lucide-react';
import { VOID_EASE } from '../../lib/motion';

interface LayerNode {
  id: string;
  label: string;
  sublabel: string;
  status: 'VERIFIED' | 'RESIDUAL_FOUND';
  latency: string;
  icon: React.ReactNode;
}

const LAYERS: LayerNode[] = [
  {
    id: 'postgres',
    label: 'PostgreSQL Primary',
    sublabel: 'Relational Table Row',
    status: 'VERIFIED',
    latency: '14ms',
    icon: <Database className="w-3.5 h-3.5 text-emerald-400" />,
  },
  {
    id: 'chromadb',
    label: 'ChromaDB Vectors',
    sublabel: '1536-dim Projection',
    status: 'RESIDUAL_FOUND',
    latency: '48ms',
    icon: <Cpu className="w-3.5 h-3.5 text-rose-400" />,
  },
  {
    id: 'cache',
    label: 'Fast Lookup Cache',
    sublabel: 'Key-Value Buffer',
    status: 'VERIFIED',
    latency: '2ms',
    icon: <HardDrive className="w-3.5 h-3.5 text-emerald-400" />,
  },
  {
    id: 'replica',
    label: 'Snapshot Replica',
    sublabel: 'PITR Recovery Ledger',
    status: 'RESIDUAL_FOUND',
    latency: '36ms',
    icon: <Layers className="w-3.5 h-3.5 text-rose-400" />,
  },
];

export const VShieldVisual: React.FC = () => {
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLayerIdx((prev) => (prev + 1) % LAYERS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const currentLayer = LAYERS[activeLayerIdx];

  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Main Architectural Frame */}
      <div className="relative rounded-xl bg-void-card/90 border border-void-border surface-hairline shadow-void-elevated p-6 sm:p-8 overflow-hidden">
        {/* Subtle Architectural Grid Backdrop */}
        <div className="absolute inset-0 bg-void-grid opacity-35 pointer-events-none" />
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(200,205,212,0.08) 0%, rgba(8,9,11,0) 70%)',
          }}
        />

        {/* Top Verification Signal Strip */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-void-muted pb-6 border-b border-void-border/70">
          <span className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-void-silver">VERIFICATION SIGNAL ACTIVE</span>
          </span>
          <span>RECORD: SYN-REC-001</span>
        </div>

        {/* Center Geometric V-Shield + Layered Rings */}
        <div className="relative z-10 py-8 flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 flex items-center justify-center">
            {/* Outer Orbital Ring */}
            <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full">
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="#292E35"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <circle cx="100" cy="100" r="64" fill="none" stroke="#1B1F25" strokeWidth="1" />
              {/* Subtle verification arc */}
              <motion.circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="#C8CDD4"
                strokeWidth="1.2"
                strokeDasharray="90 470"
                strokeLinecap="round"
                animate={{ rotate: 360 }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                style={{ originX: '100px', originY: '100px' }}
              />
            </svg>

            {/* Geometric V-Shield Core */}
            <motion.svg
              viewBox="0 0 96 96"
              className="w-24 h-24 relative z-10"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: VOID_EASE }}
            >
              <defs>
                <linearGradient id="shieldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1B1F25" />
                  <stop offset="100%" stopColor="#101216" />
                </linearGradient>
              </defs>
              <path
                d="M48 8L82 22V46C82 67 67.5 83.5 48 89C28.5 83.5 14 67 14 46V22L48 8Z"
                fill="url(#shieldFill)"
                stroke="#C8CDD4"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M48 16L74 26.8V45.5C74 61.8 62.8 74.6 48 79.2C33.2 74.6 22 61.8 22 45.5V26.8L48 16Z"
                fill="none"
                stroke="#292E35"
                strokeWidth="1"
              />
              {/* Precision V Emblem */}
              <motion.path
                d="M33 35L48 63L63 35"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: VOID_EASE, delay: 0.12 }}
              />
              <circle
                cx="48"
                cy="34"
                r="3"
                fill={currentLayer.status === 'VERIFIED' ? '#10B981' : '#EF4444'}
              />
            </motion.svg>
          </div>

          {/* Live Probed Node Indicator */}
          <div className="mt-2 text-center space-y-1">
            <div className="text-[11px] font-mono text-void-muted uppercase tracking-wider">
              Active Cross-Layer Probe
            </div>
            <div className="text-xs font-mono text-void-white flex items-center justify-center space-x-2">
              <span>{currentLayer.label}</span>
              <span className="text-void-border">&bull;</span>
              <span className={currentLayer.status === 'VERIFIED' ? 'text-emerald-400' : 'text-rose-400'}>
                {currentLayer.status}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom 4 Storage Tier Verification Nodes */}
        <div className="relative z-10 grid grid-cols-2 gap-2.5 pt-4 border-t border-void-border/70">
          {LAYERS.map((layer, idx) => {
            const isSelected = idx === activeLayerIdx;
            const isResidual = layer.status === 'RESIDUAL_FOUND';
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveLayerIdx(idx)}
                className={`text-left p-3 rounded-lg border transition-all duration-150 ${
                  isSelected
                    ? 'bg-void-surface border-void-silver/40'
                    : 'bg-void-secondary/80 border-void-border hover:border-void-silver/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    {layer.icon}
                    <span className="text-[11px] font-sans font-medium text-void-white truncate">
                      {layer.label}
                    </span>
                  </div>
                  {isResidual ? (
                    <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  )}
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-void-muted">
                  <span className="truncate">{layer.sublabel}</span>
                  <span className={isResidual ? 'text-rose-400' : 'text-emerald-400'}>
                    {layer.latency}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
