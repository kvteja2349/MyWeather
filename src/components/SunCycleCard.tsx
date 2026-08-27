import React from 'react';
import { motion } from 'framer-motion';
import { Sunrise, Sunset, Sun, Moon } from 'lucide-react';
import type { CurrentWeather } from '../types/weather';
import { calculateSunProgress, formatTimeInTimezone } from '../utils/timeFormat';

interface SunCycleCardProps {
  current: CurrentWeather;
  timezone: string;
}

export const SunCycleCard: React.FC<SunCycleCardProps> = ({ current, timezone }) => {
  const sunriseFormatted = current.sunrise
    ? formatTimeInTimezone(current.sunrise, timezone, { hour: 'numeric', minute: '2-digit', hour12: true })
    : '6:00 AM';

  const sunsetFormatted = current.sunset
    ? formatTimeInTimezone(current.sunset, timezone, { hour: 'numeric', minute: '2-digit', hour12: true })
    : '6:30 PM';

  const { percent, isNight } = calculateSunProgress(current.time, current.sunrise, current.sunset);

  // Calculate coordinates along a SVG semi-circle arc (radius = 90, center = (100, 100))
  // angle goes from 180° (left) to 0° (right)
  const angleRad = Math.PI - (percent / 100) * Math.PI;
  const sunX = 100 + 80 * Math.cos(angleRad);
  const sunY = 95 - 80 * Math.sin(angleRad);

  // Calculate daylight duration
  let daylightStr = '';
  if (current.sunrise && current.sunset) {
    const diffMs = new Date(current.sunset).getTime() - new Date(current.sunrise).getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    daylightStr = `${hours}h ${minutes}m of daylight`;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 shadow-xl shadow-black/20 flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          {isNight ? <Moon className="w-4 h-4 text-indigo-300" /> : <Sun className="w-4 h-4 text-amber-400" />}
          Sun & Solar Cycle
        </span>
        {daylightStr && (
          <span className="text-xs text-cyan-300 font-medium bg-cyan-400/10 px-2 py-0.5 rounded-full border border-cyan-400/20">
            {daylightStr}
          </span>
        )}
      </div>

      {/* Solar Arc SVG */}
      <div className="relative w-full h-36 flex items-center justify-center my-2">
        <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible">
          {/* Dashed background arc */}
          <path
            d="M 20 95 A 80 80 0 0 1 180 95"
            fill="none"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="3"
            strokeDasharray="6 6"
          />

          {/* Glowing active daylight arc portion */}
          {!isNight && (
            <path
              d="M 20 95 A 80 80 0 0 1 180 95"
              fill="none"
              stroke="url(#sunArcGradient)"
              strokeWidth="4"
              strokeDasharray={`${(percent / 100) * 251.3} 251.3`}
              strokeLinecap="round"
            />
          )}

          {/* SVG Gradient definition */}
          <defs>
            <linearGradient id="sunArcGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>

          {/* Horizon line */}
          <line x1="10" y1="95" x2="190" y2="95" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" />

          {/* Animated Sun / Moon Marker */}
          {!isNight ? (
            <g transform={`translate(${sunX}, ${sunY})`}>
              <circle r="8" fill="#fbbf24" className="drop-shadow-[0_0_12px_rgba(251,191,36,0.8)] animate-pulse" />
              <circle r="12" fill="none" stroke="#fbbf24" strokeWidth="1.5" opacity="0.5" />
            </g>
          ) : (
            <g transform="translate(100, 95)">
              <circle r="6" fill="#c7d2fe" className="drop-shadow-[0_0_8px_rgba(199,210,254,0.6)]" />
            </g>
          )}
        </svg>
      </div>

      {/* Sunrise & Sunset Times Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Sunrise className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-400">Sunrise</div>
            <div className="text-sm font-bold text-white">{sunriseFormatted}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Sunset className="w-4 h-4" />
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase font-semibold text-slate-400">Sunset</div>
            <div className="text-sm font-bold text-white">{sunsetFormatted}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
