import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Bell,
  User,
  LogOut,
  Settings as SettingsIcon,
  Menu,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';
import { BrandMark } from '../marketing/BrandMark';
import { DataSourceBadge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { DataSourceOrigin, getDataSource, subscribeDataSource } from '../../services/api';
import { dropdownVariants } from '../../lib/motion';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { currentUser, logout } = useAuth();
  const { navigate } = useRouter();
  const { toast } = useToast();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dataSource, setDataSource] = useState<DataSourceOrigin>(() => getDataSource());

  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeDataSource(setDataSource);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const notifications: Array<{ id: string; title: string; message: string; time: string }> = [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    if (q.includes('evd') || q.includes('sha') || q.includes('hash')) {
      navigate('/evidence');
    } else if (q.includes('del')) {
      navigate('/deletion-requests');
    } else if (q.includes('resurrect') || q.includes('snap') || q.includes('tomb')) {
      navigate('/resurrection');
    } else if (q.includes('retriev') || q.includes('rag') || q.includes('query')) {
      navigate('/retrieval-audit');
    } else {
      navigate('/inventory');
    }
    toast('info', 'Console Navigation', `Filtered to module matching "${searchQuery}"`);
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    await logout();
    toast('info', 'Signed Out', 'Auditor session terminated cleanly.');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 h-14 bg-void-sidebar/95 backdrop-blur-md border-b border-void-border px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Drawer Trigger + Brand */}
      <div className="flex items-center space-x-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-1.5 rounded-md text-void-subtext hover:text-void-white hover:bg-void-surface border border-void-border"
          aria-label="Open Navigation Drawer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center space-x-2.5 text-left"
        >
          <BrandMark size="sm" />
          <span className="font-display font-bold text-sm sm:text-base tracking-[0.08em] text-void-white">
            VOIDENCE
          </span>
        </button>

        <span
          className={`hidden sm:inline-flex text-[10px] font-mono px-2 py-0.5 rounded border ${
            'bg-emerald-950/25 border-emerald-500/35 text-emerald-400'
          }`}
        >
          AUTHENTICATED AUDITOR
        </span>
      </div>

      {/* Center: Quick Module Search */}
      <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md hidden md:block">
        <Search className="w-3.5 h-3.5 text-void-muted absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Jump to inventory, deletion requests, or evidence..."
          className="w-full bg-void-secondary border border-void-border rounded-md pl-9 pr-3 py-1.5 text-xs font-sans text-void-text placeholder-void-muted focus:outline-none focus:border-void-silver transition-colors"
        />
      </form>

      {/* Right Controls */}
      <div ref={menuContainerRef} className="flex items-center space-x-2.5 shrink-0">
        <div className="hidden xl:block">
          <DataSourceBadge source={dataSource} />
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-md hover:bg-void-surface text-void-subtext hover:text-void-white transition-colors relative"
            title="Verification Alerts"
            aria-label="Verification Alerts"
          >
            <Bell className="w-4 h-4" />
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 absolute top-2 right-2" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute right-0 mt-2 w-80 bg-void-card border border-void-border rounded-lg shadow-void-elevated py-2 z-40 text-xs"
              >
                <div className="px-4 py-2 border-b border-void-border flex items-center justify-between">
                  <span className="font-display font-semibold text-void-white">Audit Telemetry</span>
                  <span className="text-[10px] font-mono text-void-muted">{notifications.length} items</span>
                </div>
                <div className="divide-y divide-void-border/50 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-3.5 hover:bg-void-surface/40 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-void-white">{n.title}</span>
                        <span className="text-[10px] font-mono text-void-muted">{n.time}</span>
                      </div>
                      <p className="text-void-subtext mt-1 text-[11px] leading-relaxed">{n.message}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center space-x-2 pl-2 pr-3 py-1 rounded-md bg-void-secondary hover:bg-void-surface border border-void-border text-xs transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-void-surface border border-void-border flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-void-silver" />
            </div>
            <span className="font-sans font-medium text-void-white text-xs max-w-[110px] truncate hidden sm:block">
              {currentUser?.full_name || 'Auditor'}
            </span>
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute right-0 mt-2 w-64 bg-void-card border border-void-border rounded-lg shadow-void-elevated py-2 z-40 text-xs"
              >
                <div className="px-4 py-2.5 border-b border-void-border">
                  <div className="font-medium text-void-white">{currentUser?.full_name}</div>
                  <div className="text-[11px] font-mono text-void-muted truncate">{currentUser?.email}</div>
                  <div className="text-[10px] font-mono text-emerald-400 mt-1">{currentUser?.role}</div>
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/');
                    }}
                    className="w-full px-4 py-2 text-left text-void-subtext hover:text-void-white hover:bg-void-surface flex items-center space-x-2 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Public Website</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/settings');
                    }}
                    className="w-full px-4 py-2 text-left text-void-subtext hover:text-void-white hover:bg-void-surface flex items-center space-x-2 transition-colors"
                  >
                    <SettingsIcon className="w-3.5 h-3.5" />
                    <span>Platform Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-rose-400 hover:bg-rose-950/25 flex items-center space-x-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
