import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { Button } from '../ui/Button';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { VOID_EASE } from '../../lib/motion';

export const Navbar: React.FC = () => {
  const { currentPath, navigate } = useRouter();
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);

      if (currentPath === '/') {
        const sections = ['problem', 'showcase', 'how-it-works', 'capabilities', 'technology', 'about'];
        let current = '';
        for (const id of sections) {
          const el = document.getElementById(id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 140) current = id;
          }
        }
        setActiveHash(current);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  const navLinks = [
    {
      label: 'Platform',
      target: '/platform',
      isActive: currentPath === '/platform' || (currentPath === '/' && activeHash === 'showcase'),
    },
    {
      label: 'Capabilities',
      target: '/#capabilities',
      isActive: currentPath === '/' && activeHash === 'capabilities',
    },
    {
      label: 'How It Works',
      target: '/how-it-works',
      isActive: currentPath === '/how-it-works' || (currentPath === '/' && activeHash === 'how-it-works'),
    },
    {
      label: 'Technology',
      target: '/#technology',
      isActive: currentPath === '/' && activeHash === 'technology',
    },
    {
      label: 'About',
      target: '/#about',
      isActive: currentPath === '/' && activeHash === 'about',
    },
  ];

  const handleLinkClick = (target: string) => {
    setMobileOpen(false);
    navigate(target);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-void-bg/85 backdrop-blur-md border-b border-void-border/90 shadow-void-card'
          : 'bg-void-bg/40 backdrop-blur-xs border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Logo + Brand Name + Small Descriptor */}
        <button
          onClick={() => handleLinkClick('/')}
          className="flex items-center space-x-3 text-left group focus:outline-none"
        >
          <BrandMark className="group-hover:border-void-silver/50 transition-colors" />
          <div className="flex flex-col">
            <span className="font-display font-bold text-base tracking-[0.08em] text-void-white leading-none">
              VOIDENCE
            </span>
            <span className="text-[10px] font-mono text-void-muted tracking-wider mt-1 hidden sm:block">
              ERASURE VERIFICATION
            </span>
          </div>
        </button>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1" aria-label="Primary Navigation">
          {navLinks.map((item) => (
            <button
              key={item.label}
              onClick={() => handleLinkClick(item.target)}
              className={`relative px-3.5 py-2 text-xs font-sans font-medium rounded-md transition-colors duration-150 ${
                item.isActive
                  ? 'text-void-white bg-void-surface/80'
                  : 'text-void-subtext hover:text-void-white hover:bg-void-surface/40'
              }`}
            >
              {item.label}
              {item.isActive && (
                <motion.span
                  layoutId="publicNavIndicator"
                  transition={{ duration: 0.2, ease: VOID_EASE }}
                  className="absolute bottom-0.5 left-3 right-3 h-px bg-void-silver"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Right: Sign In & Get Started */}
        <div className="hidden md:flex items-center space-x-2.5">
          {isAuthenticated ? (
            <Button
              variant="primary"
              size="sm"
              icon={<LayoutDashboard className="w-3.5 h-3.5" />}
              onClick={() => navigate('/dashboard')}
            >
              Open Console
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                Sign In
              </Button>
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => navigate('/login')}
              >
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-md text-void-subtext hover:text-void-white hover:bg-void-surface border border-transparent hover:border-void-border transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: VOID_EASE }}
            className="md:hidden overflow-hidden bg-void-sidebar border-b border-void-border"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleLinkClick(item.target)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-sans transition-colors ${
                    item.isActive
                      ? 'bg-void-surface text-void-white font-medium'
                      : 'text-void-subtext hover:text-void-white hover:bg-void-card'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-3 mt-3 border-t border-void-border flex flex-col space-y-2">
                {isAuthenticated ? (
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    icon={<LayoutDashboard className="w-4 h-4" />}
                    onClick={() => handleLinkClick('/dashboard')}
                  >
                    Open Audit Console
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="secondary"
                      size="md"
                      className="w-full"
                      onClick={() => handleLinkClick('/login')}
                    >
                      Sign In
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      className="w-full"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      onClick={() => handleLinkClick('/login')}
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
