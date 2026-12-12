import React, { useState } from 'react';
import { Shield, Search, Bell, User, LogOut, Settings as SettingsIcon, AlertCircle, Database, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';

export const TopNav: React.FC<{ onOpenSettings?: () => void }> = ({ onOpenSettings }) => {
  const { currentUser, logout } = useAuth();
  const { toast } = useToast();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifications: Array<{ id: string; title: string; message: string; time: string; unread: boolean }> = [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      toast('info', 'Global Search', `Interrogating audit indexes for: "${searchQuery}"`);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-14 bg-void-sidebar border-b border-void-border px-6 flex items-center justify-between">
      {/* Brand & Mode Tag */}
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 rounded bg-void-surface border border-void-border flex items-center justify-center">
          <Shield className="w-4 h-4 text-void-white" />
        </div>
        <div className="flex items-center space-x-2">
          <span className="font-display font-bold text-base tracking-wider text-void-white">VOIDENCE</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/30 border border-emerald-600/40 text-emerald-400">
            ACTIVE AUDITOR
          </span>
        </div>
      </div>

      {/* Global Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative w-96 hidden md:block">
        <Search className="w-3.5 h-3.5 text-void-muted absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search test record IDs, deletion hashes, or vector tokens..."
          className="w-full bg-void-secondary border border-void-border rounded pl-9 pr-3 py-1.5 text-xs font-mono text-void-text placeholder-void-muted focus:outline-none focus:border-void-silver transition-colors"
        />
      </form>

      {/* Right Controls */}
      <div className="flex items-center space-x-3">
        {/* Storage Health Pill */}
        <div className="hidden sm:flex items-center space-x-2 px-2.5 py-1 rounded bg-void-secondary border border-void-border text-[11px] font-mono text-void-subtext">
          <Database className="w-3 h-3 text-emerald-400" />
          <span>ADAPTERS:</span>
          <span className="text-emerald-400 font-medium">3 ONLINE</span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded hover:bg-void-surface text-void-subtext hover:text-void-white transition-colors relative"
            title="Verification Alerts"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-void-sidebar" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-void-card border border-void-border rounded-lg shadow-2xl py-2 z-40 text-xs">
              <div className="px-4 py-2 border-b border-void-border flex items-center justify-between">
                <span className="font-display font-semibold text-void-white">Audit Alerts</span>
                <span className="text-[10px] font-mono text-void-muted">3 events</span>
              </div>
              <div className="divide-y divide-void-border/50 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3 hover:bg-void-surface/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-void-white">{n.title}</span>
                      <span className="text-[10px] font-mono text-void-muted">{n.time}</span>
                    </div>
                    <p className="text-void-subtext mt-1 text-[11px] leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-void-border text-center">
                <button
                  onClick={() => {
                    toast('success', 'Alerts Cleared', 'All notification badges acknowledged.');
                    setShowNotifications(false);
                  }}
                  className="text-[11px] font-mono text-void-silver hover:text-void-white transition-colors"
                >
                  Mark all as reviewed
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center space-x-2 pl-2 pr-3 py-1 rounded bg-void-secondary hover:bg-void-surface border border-void-border text-xs transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-void-surface border border-void-border flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-void-silver" />
            </div>
            <span className="font-mono text-void-white text-xs max-w-[120px] truncate">
              {currentUser?.full_name || 'Auditor'}
            </span>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-void-card border border-void-border rounded-lg shadow-2xl py-2 z-40 text-xs">
              <div className="px-4 py-2.5 border-b border-void-border">
                <div className="font-medium text-void-white">{currentUser?.full_name}</div>
                <div className="text-[11px] font-mono text-void-muted truncate">{currentUser?.email}</div>
                <div className="text-[10px] font-mono text-emerald-400 mt-1">{currentUser?.role}</div>
              </div>
              <div className="py-1">
                {onOpenSettings && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onOpenSettings();
                    }}
                    className="w-full px-4 py-2 text-left text-void-subtext hover:text-void-white hover:bg-void-surface flex items-center space-x-2 transition-colors"
                  >
                    <SettingsIcon className="w-3.5 h-3.5" />
                    <span>System Settings</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                    toast('info', 'Session Ended', 'Logged out of VOIDENCE audit console.');
                  }}
                  className="w-full px-4 py-2 text-left text-rose-400 hover:bg-rose-950/20 flex items-center space-x-2 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
