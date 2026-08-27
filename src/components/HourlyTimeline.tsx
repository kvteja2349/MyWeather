import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, ChevronLeft, ChevronRight, Droplets, Wind, History, Sparkles } from 'lucide-react';
import type { HourlyForecast, UnitSystem } from '../types/weather';
import { formatTemp, formatWindSpeed } from '../utils/unitConversion';
import { WeatherIcon } from './WeatherIcon';

interface HourlyTimelineProps {
  past24Hours: HourlyForecast[];
  next24Hours: HourlyForecast[];
  allHourly: HourlyForecast[];
  unit: UnitSystem;
}

type ModeFilter = 'past' | 'next' | 'all';

export const HourlyTimeline: React.FC<HourlyTimelineProps> = ({
  past24Hours,
  next24Hours,
  allHourly,
  unit,
}) => {
  const [filter, setFilter] = useState<ModeFilter>('past');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const displayedList = filter === 'past' ? past24Hours : filter === 'next' ? next24Hours : allHourly;

  // Auto scroll to current hour when filter changes or on initial render
  useEffect(() => {
    if (scrollContainerRef.current) {
      const currentCard = scrollContainerRef.current.querySelector('[data-current="true"]');
      if (currentCard) {
        currentCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } else {
        scrollContainerRef.current.scrollLeft = 0;
      }
    }
  }, [filter, displayedList]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const amount = direction === 'left' ? -350 : 350;
      scrollContainerRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full my-8">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 md:p-8 shadow-2xl shadow-black/30"
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                  Hourly Timeline
                </h2>
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Core Feature
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-400 mt-0.5">
                Detailed weather data tracking past 24 hours and upcoming forecast
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center bg-white/[0.06] p-1 rounded-2xl border border-white/10 backdrop-blur-md">
            <button
              onClick={() => setFilter('past')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                filter === 'past'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Last 24 Hours</span>
            </button>
            
            <button
              onClick={() => setFilter('next')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                filter === 'next'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Next 24 Hours</span>
            </button>

            <button
              onClick={() => setFilter('all')}
              className={`hidden md:flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full 48h</span>
            </button>
          </div>

        </div>

        {/* Timeline Horizontal Scrollable Wrapper */}
        <div className="relative group">
          
          {/* Left Arrow Button */}
          <button
            onClick={() => scroll('left')}
            className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 items-center justify-center rounded-full bg-slate-900/90 border border-white/20 text-white shadow-xl hover:bg-cyan-500 hover:border-cyan-400 transition-all opacity-0 group-hover:opacity-100"
            aria-label="Scroll timeline left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={() => scroll('right')}
            className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 items-center justify-center rounded-full bg-slate-900/90 border border-white/20 text-white shadow-xl hover:bg-cyan-500 hover:border-cyan-400 transition-all opacity-0 group-hover:opacity-100"
            aria-label="Scroll timeline right"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Scrollable Container */}
          <div
            ref={scrollContainerRef}
            className="flex items-stretch gap-3 overflow-x-auto pb-4 pt-2 px-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent snap-x snap-mandatory scroll-smooth"
          >
            {displayedList.map((item, idx) => {
              return (
                <div
                  key={`${item.time}-${idx}`}
                  data-current={item.isCurrent}
                  className={`snap-center shrink-0 w-32 md:w-36 flex flex-col justify-between p-4 rounded-2xl border transition-all duration-300 ${
                    item.isCurrent
                      ? 'bg-gradient-to-b from-cyan-500/25 via-cyan-500/10 to-transparent border-cyan-400/60 shadow-xl shadow-cyan-500/10 ring-1 ring-cyan-400/40 scale-105 z-10'
                      : item.isPast
                      ? 'bg-white/[0.02] border-white/[0.06] opacity-75 hover:opacity-100 hover:bg-white/[0.05]'
                      : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] hover:border-white/20'
                  }`}
                >
                  {/* Time Badge */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold ${
                        item.isCurrent
                          ? 'text-cyan-300 font-bold bg-cyan-400/20 px-2 py-0.5 rounded-full border border-cyan-400/30'
                          : item.isPast
                          ? 'text-slate-400'
                          : 'text-slate-200'
                      }`}
                    >
                      {item.displayTime}
                    </span>

                    {item.isPast && (
                      <span className="text-[9px] uppercase tracking-widest font-mono text-slate-500">
                        Past
                      </span>
                    )}
                  </div>

                  {/* Weather Icon */}
                  <div className="my-3 flex flex-col items-center">
                    <WeatherIcon
                      code={item.condition.code}
                      isDay={item.condition.isDay}
                      className="w-8 h-8 md:w-10 md:h-10 my-1"
                    />
                    <span className="text-[11px] text-slate-300 text-center line-clamp-1 mt-1 font-medium">
                      {item.condition.label}
                    </span>
                  </div>

                  {/* Temperature */}
                  <div className="text-center my-1">
                    <span className="text-xl md:text-2xl font-bold text-white tracking-tight">
                      {formatTemp(item.temperature, unit)}
                    </span>
                  </div>

                  {/* Metrics Footer (Precipitation, Wind, Humidity) */}
                  <div className="space-y-1.5 pt-2 border-t border-white/[0.06] text-[11px] text-slate-400">
                    {/* Rain Prob */}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-cyan-400">
                        <Droplets className="w-3 h-3" />
                        <span>Rain</span>
                      </span>
                      <span className="font-semibold text-slate-200">{item.precipitationProbability}%</span>
                    </div>

                    {/* Wind */}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-sky-400">
                        <Wind className="w-3 h-3" />
                        <span>Wind</span>
                      </span>
                      <span className="font-semibold text-slate-200">{formatWindSpeed(item.windSpeed, unit).split(' ')[0]}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </motion.div>
    </section>
  );
};
