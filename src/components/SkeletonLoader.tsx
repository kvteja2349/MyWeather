import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export const SkeletonLoader: React.FC = () => {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-pulse px-4 py-6">
      
      {/* Hero Skeleton Card */}
      <div className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-8 md:p-10 shadow-2xl relative overflow-hidden">
        
        {/* Shimmer Overlay */}
        <motion.div
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.05] to-transparent pointer-events-none"
          animate={{ translateX: ['-100%', '100%'] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
        />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-2">
              <div className="h-4 w-32 bg-white/10 rounded-full" />
              <div className="h-4 w-24 bg-white/10 rounded-full" />
            </div>

            <div className="flex items-center gap-6">
              <div className="h-24 w-36 bg-white/10 rounded-2xl" />
              <div className="space-y-2">
                <div className="h-8 w-48 bg-white/10 rounded-xl" />
                <div className="h-4 w-32 bg-white/10 rounded-lg" />
              </div>
            </div>
          </div>

          {/* Quick Stats Skeletons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3.5 w-full lg:w-auto">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 w-36 bg-white/10 rounded-2xl" />
            ))}
          </div>

        </div>

      </div>

      {/* Timeline Skeleton */}
      <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-6 md:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-6 w-48 bg-white/10 rounded-xl" />
          <div className="h-8 w-64 bg-white/10 rounded-2xl" />
        </div>
        <div className="flex gap-4 overflow-hidden pt-4">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="shrink-0 h-44 w-32 bg-white/10 rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Chart Skeleton */}
      <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-6 md:p-8 h-72 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Sparkles className="w-6 h-6 text-cyan-400 animate-spin" />
          <span className="text-xs tracking-wider uppercase font-semibold">Synchronizing atmospheric data...</span>
        </div>
      </div>

    </div>
  );
};
