import React from 'react';
import { Sparkles, Globe, Shield } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full mt-16 py-8 border-t border-white/[0.08] text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-cyan-400" />
          </div>
          <span className="font-semibold text-slate-300">AETHER PRO</span>
          <span>•</span>
          <span>Next-Gen Weather Intelligence</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-slate-400">
          <span className="flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>Open-Meteo High Resolution Model</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>No Ads • No Tracking</span>
          </span>
        </div>

      </div>
    </footer>
  );
};
