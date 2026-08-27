import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Droplets, Wind, Sun, ChevronRight, X } from 'lucide-react';
import type { DailyForecast as DailyForecastType, UnitSystem } from '../types/weather';
import { formatTemp, formatWindSpeed } from '../utils/unitConversion';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyForecastType[];
  unit: UnitSystem;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, unit }) => {
  const [selectedDay, setSelectedDay] = useState<DailyForecastType | null>(null);

  if (!daily || daily.length === 0) return null;

  // Calculate week's global min and max temperature for proportional bar representation
  const weekMin = Math.min(...daily.map((d) => d.minTemp));
  const weekMax = Math.max(...daily.map((d) => d.maxTemp));
  const tempRange = Math.max(1, weekMax - weekMin);

  return (
    <section className="w-full my-8">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 md:p-8 shadow-2xl shadow-black/30"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                7-Day Weather Outlook
              </h2>
              <p className="text-xs md:text-sm text-slate-400">
                Extended day-by-day forecast & temperature ranges
              </p>
            </div>
          </div>
        </div>

        {/* Forecast List Grid / Column */}
        <div className="divide-y divide-white/[0.06]">
          {daily.map((item, idx) => {
            // Calculate proportional bar left offset & width percentage
            const leftPercent = Math.max(0, ((item.minTemp - weekMin) / tempRange) * 100);
            const widthPercent = Math.max(8, ((item.maxTemp - item.minTemp) / tempRange) * 100);

            return (
              <div
                key={`${item.date}-${idx}`}
                onClick={() => setSelectedDay(item)}
                className="group py-4 px-2 md:px-4 rounded-2xl hover:bg-white/[0.05] transition-all cursor-pointer flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-6"
              >
                {/* Day & Condition info */}
                <div className="flex items-center gap-4 min-w-[200px]">
                  <WeatherIcon code={item.condition.code} isDay={true} className="w-8 h-8 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm md:text-base">{item.dayName}</span>
                      {item.dayName === 'Today' && (
                        <span className="text-[10px] uppercase font-bold text-cyan-300 bg-cyan-400/20 px-1.5 py-0.5 rounded border border-cyan-400/30">
                          Now
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{item.condition.label}</span>
                  </div>
                </div>

                {/* Rain probability pill */}
                <div className="flex items-center gap-1 text-xs text-cyan-400 font-semibold min-w-[70px]">
                  {item.precipitationProbability > 0 ? (
                    <>
                      <Droplets className="w-3.5 h-3.5" />
                      <span>{item.precipitationProbability}%</span>
                    </>
                  ) : (
                    <span className="text-slate-500 text-[11px] font-normal">No rain</span>
                  )}
                </div>

                {/* Temperature Range Bar */}
                <div className="flex-1 w-full md:w-auto flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-400 w-9 text-right">
                    {formatTemp(item.minTemp, unit)}
                  </span>

                  {/* Range Track */}
                  <div className="flex-1 bg-white/10 h-2 rounded-full relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-400 transition-all duration-500"
                      style={{
                        left: `${leftPercent}%`,
                        width: `${widthPercent}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs font-semibold text-white w-9">
                    {formatTemp(item.maxTemp, unit)}
                  </span>
                </div>

                {/* Arrow indicator */}
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all hidden md:block" />
              </div>
            );
          })}
        </div>

        {/* Detailed Modal on Day Selection */}
        <AnimatePresence>
          {selectedDay && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#0F1420] border border-white/20 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-6 relative"
              >
                <button
                  onClick={() => setSelectedDay(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-4">
                  <WeatherIcon code={selectedDay.condition.code} isDay={true} className="w-12 h-12" />
                  <div>
                    <h3 className="text-2xl font-bold text-white">{selectedDay.dayName} Outlook</h3>
                    <p className="text-xs text-slate-400">{selectedDay.condition.label}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-white/[0.05] border border-white/10 p-3.5 rounded-2xl">
                    <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Temperature</div>
                    <div className="text-base font-bold text-white">
                      {formatTemp(selectedDay.minTemp, unit)} - {formatTemp(selectedDay.maxTemp, unit)}
                    </div>
                  </div>

                  <div className="bg-white/[0.05] border border-white/10 p-3.5 rounded-2xl">
                    <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Precipitation</div>
                    <div className="text-base font-bold text-cyan-400 flex items-center gap-1">
                      <Droplets className="w-4 h-4" />
                      <span>{selectedDay.precipitationProbability}%</span>
                    </div>
                  </div>

                  <div className="bg-white/[0.05] border border-white/10 p-3.5 rounded-2xl">
                    <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Max Wind Speed</div>
                    <div className="text-base font-bold text-sky-400 flex items-center gap-1">
                      <Wind className="w-4 h-4" />
                      <span>{formatWindSpeed(selectedDay.windSpeedMax, unit)}</span>
                    </div>
                  </div>

                  <div className="bg-white/[0.05] border border-white/10 p-3.5 rounded-2xl">
                    <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Max UV Index</div>
                    <div className="text-base font-bold text-amber-400 flex items-center gap-1">
                      <Sun className="w-4 h-4" />
                      <span>{selectedDay.uvIndexMax.toFixed(1)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedDay(null)}
                  className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-semibold text-sm transition-colors shadow-lg shadow-cyan-500/20"
                >
                  Close
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};
