import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowUp, ArrowDown, Droplets, Wind, Sun, Compass } from 'lucide-react';
import type { CurrentWeather, GeoLocation, UnitSystem } from '../types/weather';
import { formatTemp, formatWindSpeed, getUVDescription, getWindDirectionCardinal } from '../utils/unitConversion';
import { formatDateInTimezone, formatTimeInTimezone, getGreeting } from '../utils/timeFormat';
import { WeatherIcon } from './WeatherIcon';

interface HeroWeatherProps {
  current: CurrentWeather;
  location: GeoLocation;
  unit: UnitSystem;
}

export const HeroWeather: React.FC<HeroWeatherProps> = ({ current, location, unit }) => {
  const greeting = getGreeting(current.time, location.timezone);
  const formattedDate = formatDateInTimezone(current.time, location.timezone);
  const formattedTime = formatTimeInTimezone(current.time, location.timezone);
  const uvInfo = getUVDescription(current.uvIndex);
  const windCardinal = getWindDirectionCardinal(current.windDirection);

  return (
    <section className="relative w-full my-4">
      {/* Frosted Glass Container */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl backdrop-blur-2xl bg-gradient-to-b from-white/[0.07] to-white/[0.02] border border-white/15 p-6 md:p-10 shadow-2xl shadow-black/40"
      >
        {/* Subtle accent corner glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          
          {/* Left Column: Greeting, City, Big Temperature */}
          <div className="space-y-4 max-w-2xl">
            
            {/* Top Tagline / Date */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs md:text-sm text-slate-400 font-medium">
              <span className="text-cyan-400/90 font-semibold uppercase tracking-wider">{greeting}</span>
              <span>•</span>
              <div className="flex items-center gap-1.5 bg-white/[0.06] border border-white/10 px-2.5 py-1 rounded-full text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>{location.name}</span>
                {location.country && <span className="text-slate-400">, {location.country}</span>}
              </div>
              <span>•</span>
              <span className="text-slate-400">{formattedDate} ({formattedTime})</span>
            </div>

            {/* Main Temperature & Icon */}
            <div className="flex flex-wrap items-baseline gap-6 pt-1">
              <div className="flex items-start">
                <span className="text-7xl sm:text-8xl md:text-9xl font-extrabold tracking-tighter text-white drop-shadow-lg">
                  {formatTemp(current.temperature, unit, false)}
                </span>
                <span className="text-4xl md:text-6xl font-light text-cyan-400 ml-1 mt-2">°</span>
              </div>

              {/* Weather Condition Stack */}
              <div className="flex flex-col justify-center space-y-1">
                <div className="flex items-center gap-3">
                  <WeatherIcon code={current.condition.code} isDay={current.isDay} className="w-10 h-10 md:w-12 md:h-12" />
                  <h1 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
                    {current.condition.label}
                  </h1>
                </div>

                <div className="flex items-center gap-3 text-sm md:text-base text-slate-300 font-medium pt-1">
                  <span>Feels like <strong className="text-white">{formatTemp(current.apparentTemperature, unit)}</strong></span>
                  <span className="text-slate-600">|</span>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center text-rose-400 font-semibold">
                      <ArrowUp className="w-3.5 h-3.5 mr-0.5" />
                      {formatTemp(current.highTemp, unit)}
                    </span>
                    <span className="flex items-center text-cyan-400 font-semibold">
                      <ArrowDown className="w-3.5 h-3.5 mr-0.5" />
                      {formatTemp(current.lowTemp, unit)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Quick Stats Cards Grid */}
          <div className="w-full lg:w-auto grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3.5 shrink-0">
            
            {/* Humidity */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md hover:bg-white/[0.07] transition-all">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Humidity</div>
                <div className="text-lg font-bold text-white">{current.humidity}%</div>
              </div>
            </div>

            {/* Wind */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md hover:bg-white/[0.07] transition-all">
              <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <Wind className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Wind</div>
                <div className="text-lg font-bold text-white flex items-center gap-1">
                  <span>{formatWindSpeed(current.windSpeed, unit)}</span>
                  <span className="text-xs text-cyan-400 font-normal">{windCardinal}</span>
                </div>
              </div>
            </div>

            {/* UV Index */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md hover:bg-white/[0.07] transition-all">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">UV Index</div>
                <div className="text-lg font-bold text-white flex items-center gap-1.5">
                  <span>{current.uvIndex.toFixed(1)}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${uvInfo.colorClass}`}>
                    {uvInfo.text}
                  </span>
                </div>
              </div>
            </div>

            {/* Precipitation Prob */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md hover:bg-white/[0.07] transition-all">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Rain Prob</div>
                <div className="text-lg font-bold text-white">{current.precipitationProb}%</div>
              </div>
            </div>

          </div>

        </div>
      </motion.div>
    </section>
  );
};
