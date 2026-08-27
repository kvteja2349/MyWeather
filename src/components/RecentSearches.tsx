import React from 'react';
import { MapPin } from 'lucide-react';
import type { GeoLocation } from '../types/weather';

interface RecentSearchesProps {
  recents: GeoLocation[];
  onSelect: (location: GeoLocation) => void;
  currentLocationId: number | string;
}

export const RecentSearches: React.FC<RecentSearchesProps> = ({
  recents,
  onSelect,
  currentLocationId,
}) => {
  if (!recents || recents.length === 0) return null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto py-2 px-1 scrollbar-none my-2">
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
        Recent:
      </span>
      {recents.map((loc) => {
        const isCurrent = loc.id === currentLocationId || loc.name === currentLocationId;
        return (
          <button
            key={`${loc.id}-${loc.name}`}
            onClick={() => onSelect(loc)}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
              isCurrent
                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40 shadow-sm'
                : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08] hover:border-white/20'
            }`}
          >
            <MapPin className="w-3 h-3 text-cyan-400" />
            <span>{loc.name}</span>
            {loc.countryCode && <span className="text-[10px] text-slate-500 uppercase">{loc.countryCode}</span>}
          </button>
        );
      })}
    </div>
  );
};
