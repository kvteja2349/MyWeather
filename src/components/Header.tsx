import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X, RefreshCw, Sparkles, Navigation } from 'lucide-react';
import type { GeoLocation, UnitSystem } from '../types/weather';
import { searchLocations } from '../services/weatherService';
import { getTimeAgo } from '../utils/timeFormat';

interface HeaderProps {
  onSelectLocation: (location: GeoLocation) => void;
  onRequestLocation: () => void;
  unit: UnitSystem;
  onToggleUnit: () => void;
  isLocating: boolean;
  isLoading: boolean;
  onRefresh: () => void;
  lastUpdated?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onSelectLocation,
  onRequestLocation,
  unit,
  onToggleUnit,
  isLocating,
  isLoading,
  onRefresh,
  lastUpdated,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search fetch
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchLocations(query);
      setSuggestions(results);
      setIsSearching(false);
      setIsOpen(true);
      setSelectedIndex(-1);
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global shortcut '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelect(suggestions[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSelect = (loc: GeoLocation) => {
    onSelectLocation(loc);
    setQuery('');
    setIsOpen(false);
    setSuggestions([]);
    inputRef.current?.blur();
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-[#0A0D14]/70 border-b border-white/[0.08] px-4 md:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3.5">
        
        {/* Brand / Logo */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-2.5 group cursor-pointer" onClick={onRefresh}>
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500/20 via-sky-500/10 to-indigo-500/20 border border-white/15 backdrop-blur-md shadow-lg shadow-cyan-500/10 group-hover:border-cyan-400/40 transition-all">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
                AETHER
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-semibold tracking-widest text-cyan-400/80 bg-cyan-400/10 border border-cyan-400/20 px-1.5 py-0.5 rounded-md">
                PRO
              </span>
            </div>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onToggleUnit}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/10 active:scale-95 transition-all"
            >
              {unit === 'metric' ? '°C' : '°F'}
            </button>
            <button
              onClick={onRequestLocation}
              disabled={isLocating}
              className="p-2 rounded-lg bg-white/[0.06] border border-white/10 text-cyan-400 hover:bg-cyan-500/10 active:scale-95 transition-all"
              title="Use current location"
            >
              {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Location Search Bar */}
        <div ref={containerRef} className="relative w-full md:max-w-md">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search city, country..."
              className="w-full bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.09] text-sm text-slate-100 placeholder:text-slate-500 pl-10 pr-20 py-2.5 rounded-xl border border-white/10 focus:border-cyan-400/50 focus:outline-none focus:ring-1 focus:ring-cyan-400/30 transition-all backdrop-blur-md"
            />

            {/* Right icons in search input */}
            <div className="absolute right-3 flex items-center gap-1.5">
              {query ? (
                <button
                  onClick={() => {
                    setQuery('');
                    setSuggestions([]);
                    setIsOpen(false);
                  }}
                  className="p-1 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block text-[10px] font-mono text-slate-400 bg-white/[0.08] border border-white/10 px-1.5 py-0.5 rounded">
                  /
                </kbd>
              )}

              {isSearching && <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />}
            </div>
          </div>

          {/* Suggestions Dropdown */}
          {isOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#0F1420]/95 border border-white/15 rounded-xl shadow-2xl backdrop-blur-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              {suggestions.length > 0 ? (
                <ul className="max-h-64 overflow-y-auto divide-y divide-white/[0.04]">
                  {suggestions.map((item, index) => {
                    const isSelected = index === selectedIndex;
                    return (
                      <li key={`${item.id}-${index}`}>
                        <button
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`w-full text-left px-4 py-3 flex items-center justify-between transition-colors ${
                            isSelected ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-200 hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <MapPin className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-400'}`} />
                            <div>
                              <div className="text-sm font-medium">{item.name}</div>
                              <div className="text-xs text-slate-400">
                                {[item.admin1, item.country].filter(Boolean).join(', ')}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] font-mono text-slate-500">{item.countryCode}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : !isSearching ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No cities found matching "{query}"
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Desktop Controls & Meta Info */}
        <div className="hidden md:flex items-center gap-3">
          
          {/* Current Location Button */}
          <button
            onClick={onRequestLocation}
            disabled={isLocating}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl bg-white/[0.05] hover:bg-white/[0.09] active:scale-95 border border-white/10 text-cyan-300 hover:text-cyan-200 transition-all backdrop-blur-md"
            title="Locate device coordinates"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <span>Current Location</span>
          </button>

          {/* Temperature Unit Segmented Toggle */}
          <div className="flex items-center bg-white/[0.05] p-1 rounded-xl border border-white/10 backdrop-blur-md">
            <button
              onClick={() => unit !== 'metric' && onToggleUnit()}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                unit === 'metric'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => unit !== 'imperial' && onToggleUnit()}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                unit === 'imperial'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>

          {/* Refresh / Last Updated Badge */}
          {lastUpdated && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] text-slate-400 hover:text-slate-200 transition-all"
              title="Refresh weather data"
            >
              <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
              <span>{getTimeAgo(lastUpdated)}</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
