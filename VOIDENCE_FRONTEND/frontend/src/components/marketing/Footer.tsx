import React from 'react';
import { BrandMark } from './BrandMark';
import { useRouter } from '../../context/RouterContext';

export const Footer: React.FC = () => {
  const { navigate } = useRouter();
  return (
    <footer id="about" className="bg-void-sidebar border-t border-void-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <button type="button" onClick={() => navigate('/')} className="flex items-center gap-3 text-left">
            <BrandMark />
            <div><div className="font-display text-base font-bold tracking-[0.08em] text-void-white">VOIDENCE</div><div className="mt-1 text-[10px] font-mono text-void-muted">VERIFY BEYOND DELETION</div></div>
          </button>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-void-subtext" aria-label="Footer navigation">
            <button type="button" onClick={() => navigate('/how-it-works')} className="hover:text-void-white">How it works</button>
            <button type="button" onClick={() => navigate('/login')} className="hover:text-void-white">Sign in</button>
            <button type="button" onClick={() => navigate('/help')} className="hover:text-void-white">Help</button>
          </nav>
        </div>
        <div className="mt-8 border-t border-void-border pt-5 flex flex-col sm:flex-row justify-between gap-3 text-[11px] text-void-muted">
          <span>&copy; {new Date().getFullYear()} VOIDENCE</span>
          <span>Verification reports do not replace authorized compliance audits.</span>
        </div>
      </div>
    </footer>
  );
};
