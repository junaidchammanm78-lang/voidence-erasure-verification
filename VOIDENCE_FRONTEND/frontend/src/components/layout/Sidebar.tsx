import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Plus,
  History,
  FileCheck2,
  Bell,
  CircleHelp,
  Settings,
  ChevronLeft,
  ChevronRight,
  Globe,
  X,
} from 'lucide-react';
import { AppRoute, useRouter } from '../../context/RouterContext';
import { VOID_EASE } from '../../lib/motion';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const NAV_ITEMS: { route: AppRoute; label: string; icon: React.ReactNode; group: string }[] = [
  { route: '/dashboard', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, group: 'CORE' },
  { route: '/new-verification', label: 'New Verification', icon: <Plus className="w-4 h-4" />, group: 'WORK' },
  { route: '/verification-history', label: 'Verification History', icon: <History className="w-4 h-4" />, group: 'WORK' },
  { route: '/reports', label: 'Reports', icon: <FileCheck2 className="w-4 h-4" />, group: 'WORK' },
  { route: '/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, group: 'SUPPORT' },
  { route: '/help', label: 'Help & Support', icon: <CircleHelp className="w-4 h-4" />, group: 'SUPPORT' },
  { route: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" />, group: 'SYSTEM' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { currentPath, navigate } = useRouter();

  const handleSelect = (route: AppRoute) => {
    navigate(route);
    onCloseMobile();
  };

  const renderLinks = (isMobile: boolean) => (
    <div className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
      {(!collapsed || isMobile) && (
        <div className="px-3 pb-2 text-[10px] font-mono tracking-[0.14em] text-void-muted uppercase">
          Verification Console
        </div>
      )}
      {NAV_ITEMS.map((item) => {
        const isActive = currentPath === item.route;
        return (
          <button
            key={item.route}
            type="button"
            onClick={() => handleSelect(item.route)}
            title={collapsed && !isMobile ? item.label : undefined}
            className={`w-full flex items-center rounded-md transition-colors duration-150 text-xs font-sans group relative ${
              collapsed && !isMobile ? 'justify-center p-2.5' : 'px-3 py-2 space-x-3'
            } ${
              isActive
                ? 'bg-void-surface text-void-white border border-void-border font-medium shadow-sm'
                : 'text-void-subtext hover:bg-void-card hover:text-void-text border border-transparent'
            }`}
          >
            <span className={`shrink-0 ${isActive ? 'text-void-white' : 'text-void-silver group-hover:text-void-white'}`}>
              {item.icon}
            </span>
            {(!collapsed || isMobile) && (
              <span className="flex-1 text-left truncate">{item.label}</span>
            )}
            {isActive && (
              <motion.span
                layoutId={isMobile ? 'mobileSidebarRail' : 'desktopSidebarRail'}
                transition={{ duration: 0.2, ease: VOID_EASE }}
                className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-void-white rounded-r"
              />
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex bg-void-sidebar border-r border-void-border flex-col transition-all duration-200 select-none shrink-0 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {renderLinks(false)}

        {/* Footer Controls */}
        <div className="p-3 border-t border-void-border space-y-2">
          <button
            type="button"
            onClick={() => handleSelect('/')}
            title={collapsed ? 'Public Website' : undefined}
            className={`w-full flex items-center rounded-md text-xs font-sans text-void-subtext hover:text-void-white hover:bg-void-card transition-colors ${
              collapsed ? 'justify-center p-2' : 'px-3 py-2 space-x-2.5'
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Public Website</span>}
          </button>

          <div className="flex items-center justify-between pt-1">
            {!collapsed && (
              <span className="text-[10px] font-mono text-void-muted pl-2">v0.1.0-prototype</span>
            )}
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-md hover:bg-void-surface text-void-muted hover:text-void-white transition-colors ml-auto"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-void-sidebar border-r border-void-border flex flex-col h-full">
            <div className="px-4 h-14 border-b border-void-border flex items-center justify-between">
              <span className="font-display font-bold text-sm tracking-wider text-void-white">
                VOIDENCE NAVIGATION
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded hover:bg-void-surface text-void-subtext hover:text-void-white"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderLinks(true)}
            <div className="p-3 border-t border-void-border">
              <button
                type="button"
                onClick={() => handleSelect('/')}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-md text-xs font-sans text-void-subtext hover:text-void-white hover:bg-void-card"
              >
                <Globe className="w-4 h-4" />
                <span>Return to Public Website</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
