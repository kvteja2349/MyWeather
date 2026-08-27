import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, MapPin, RefreshCw, WifiOff, Compass } from 'lucide-react';
import type { WeatherError, GeoLocation } from '../types/weather';
import { DEFAULT_LOCATION } from '../services/weatherService';

interface ErrorStateProps {
  error: WeatherError;
  onRetry: () => void;
  onSelectLocation: (loc: GeoLocation) => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ error, onRetry, onSelectLocation }) => {
  const getIcon = () => {
    switch (error.type) {
      case 'PERMISSION_DENIED':
      case 'LOCATION_UNAVAILABLE':
        return <Compass className="w-10 h-10 text-amber-400" />;
      case 'NETWORK_ERROR':
        return <WifiOff className="w-10 h-10 text-rose-400" />;
      default:
        return <AlertTriangle className="w-10 h-10 text-cyan-400" />;
    }
  };

  const popularCities: GeoLocation[] = [
    DEFAULT_LOCATION,
    { id: 2643743, name: 'London', country: 'United Kingdom', latitude: 51.50853, longitude: -0.12574, timezone: 'Europe/London' },
    { id: 1850147, name: 'Tokyo', country: 'Japan', latitude: 35.6895, longitude: 139.6917, timezone: 'Asia/Tokyo' },
    { id: 2988507, name: 'Paris', country: 'France', latitude: 48.85341, longitude: 2.3488, timezone: 'Europe/Paris' },
  ];

  return (
    <div className="w-full max-w-xl mx-auto my-12 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/15 p-8 text-center shadow-2xl shadow-black/50 space-y-6 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

        {/* Icon Container */}
        <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-white/[0.06] border border-white/10 shadow-lg">
          {getIcon()}
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">{error.message}</h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">{error.detail}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onRetry}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-semibold text-sm transition-all shadow-lg shadow-cyan-500/25 active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>

        {/* Popular Cities Suggestion */}
        <div className="pt-6 border-t border-white/[0.08] space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Or select a popular destination:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {popularCities.map((city) => (
              <button
                key={city.id}
                onClick={() => onSelectLocation(city)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition-all"
              >
                <MapPin className="w-3 h-3 text-cyan-400" />
                <span>{city.name}</span>
              </button>
            ))}
          </div>
        </div>

      </motion.div>
    </div>
  );
};
