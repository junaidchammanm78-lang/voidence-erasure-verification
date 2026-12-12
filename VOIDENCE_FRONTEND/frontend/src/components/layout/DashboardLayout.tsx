import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { DataSourceBadge } from '../ui/Badge';
import { useRouter } from '../../context/RouterContext';
import { DataSourceOrigin, getDataSource, subscribeDataSource } from '../../services/api';
import { pageVariants } from '../../lib/motion';

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dataSource, setDataSource] = useState<DataSourceOrigin>(() => getDataSource());
  const { currentPath } = useRouter();

  useEffect(() => {
    return subscribeDataSource(setDataSource);
  }, []);

  return (
    <div className="min-h-screen bg-void-bg text-void-text flex flex-col font-sans">
      <div className="bg-void-secondary border-b border-void-border px-4 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center gap-2 text-void-subtext"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /><span>Account workspace connected</span></div>
        <div className="xl:hidden"><DataSourceBadge source={dataSource} /></div>
      </div>

      {/* Top Navigation */}
      <Header onOpenMobileMenu={() => setMobileOpen(true)} />

      {/* App Shell Body */}
      <div className="flex-1 flex min-w-0">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <main className="flex-1 min-w-0 bg-void-bg p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPath}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-7xl mx-auto space-y-6"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
