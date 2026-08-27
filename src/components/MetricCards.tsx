import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Wind, Droplets, Gauge, Eye, CloudRain, Compass } from 'lucide-react';
import type { CurrentWeather, UnitSystem } from '../types/weather';
import {
  formatWindSpeed,
  formatPressure,
  formatVisibility,
  formatPrecipitation,
  getUVDescription,
  getWindDirectionCardinal,
} from '../utils/unitConversion';

interface MetricCardsProps {
  current: CurrentWeather;
  unit: UnitSystem;
}

export const MetricCards: React.FC<MetricCardsProps> = ({ current, unit }) => {
  const uvInfo = getUVDescription(current.uvIndex);
  const windCardinal = getWindDirectionCardinal(current.windDirection);

  // Dew point approximation: T - ((100 - RH)/5)
  const dewPointC = current.temperature - (100 - current.humidity) / 5;
  const dewPointFormatted = Math.round(unit === 'imperial' ? (dewPointC * 9) / 5 + 32 : dewPointC);

  // Humidity comfort rating
  const getHumidityComfort = (rh: number) => {
    if (rh < 30) return 'Dry air';
    if (rh <= 60) return 'Comfortable';
    if (rh <= 75) return 'Humid';
    return 'Very humid';
  };

  // Pressure rating
  const getPressureStatus = (hpa: number) => {
    if (hpa < 1005) return 'Low Pressure';
    if (hpa <= 1020) return 'Normal Pressure';
    return 'High Pressure';
  };

  // Visibility rating
  const getVisibilityStatus = (km: number) => {
    if (km >= 10) return 'Excellent clarity';
    if (km >= 5) return 'Moderate visibility';
    return 'Low visibility';
  };

  return (
    <section className="w-full my-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        
        {/* Card 1: UV Index */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col justify-between hover:bg-white/[0.07] transition-all shadow-xl shadow-black/20"
        >
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-400" />
                UV Index
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${uvInfo.colorClass}`}>
                {uvInfo.text}
              </span>
            </div>

            <div className="text-3xl font-bold text-white mb-3">
              {current.uvIndex.toFixed(1)} <span className="text-sm font-normal text-slate-400">/ 11</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden mb-3">
              <div
                className="bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${uvInfo.barPercent}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-400">
            {current.uvIndex <= 2
              ? 'Minimal sun protection needed. Enjoy the outdoors.'
              : current.uvIndex <= 7
              ? 'Wear sunglasses and apply SPF 30+ sunscreen during peak solar hours.'
              : 'Extra protection required. Seek shade during midday hours.'}
          </p>
        </motion.div>

        {/* Card 2: Wind & Direction */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col justify-between hover:bg-white/[0.07] transition-all shadow-xl shadow-black/20"
        >
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                <Wind className="w-4 h-4 text-sky-400" />
                Wind Velocity
              </span>
              <span className="text-xs font-mono font-semibold text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-full border border-cyan-400/20">
                {windCardinal} ({current.windDirection}°)
              </span>
            </div>

            <div className="flex items-center justify-between mb-3">
              <div className="text-3xl font-bold text-white">
                {formatWindSpeed(current.windSpeed, unit)}
              </div>

              {/* Mini Compass Rosette */}
              <div className="relative w-12 h-12 rounded-full border border-white/15 bg-white/[0.05] flex items-center justify-center">
                <Compass
                  className="w-8 h-8 text-cyan-400 transition-transform duration-700"
                  style={{ transform: `rotate(${current.windDirection}deg)` }}
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Blowing from <strong className="text-slate-200">{windCardinal}</strong> at a continuous speed. No dangerous gale alerts.
          </p>
        </motion.div>

        {/* Card 3: Humidity & Dew Point */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col justify-between hover:bg-white/[0.07] transition-all shadow-xl shadow-black/20"
        >
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                <Droplets className="w-4 h-4 text-cyan-400" />
                Humidity
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {getHumidityComfort(current.humidity)}
              </span>
            </div>

            <div className="text-3xl font-bold text-white mb-2">
              {current.humidity}%
            </div>

            {/* Dew point badge */}
            <div className="text-xs text-slate-400 mb-3">
              The dew point is <strong className="text-slate-200">{dewPointFormatted}°</strong> right now.
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Relative moisture content of the atmosphere surrounding your current location.
          </p>
        </motion.div>

        {/* Card 4: Pressure */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col justify-between hover:bg-white/[0.07] transition-all shadow-xl shadow-black/20"
        >
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                <Gauge className="w-4 h-4 text-indigo-400" />
                Barometric Pressure
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {getPressureStatus(current.pressure)}
              </span>
            </div>

            <div className="text-3xl font-bold text-white mb-2">
              {formatPressure(current.pressure, unit)}
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Surface atmospheric pressure normalized to sea level standards.
          </p>
        </motion.div>

        {/* Card 5: Visibility */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col justify-between hover:bg-white/[0.07] transition-all shadow-xl shadow-black/20"
        >
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" />
                Visibility
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {getVisibilityStatus(current.visibility)}
              </span>
            </div>

            <div className="text-3xl font-bold text-white mb-2">
              {formatVisibility(current.visibility, unit)}
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Maximum distance at which prominent objects can be clearly identified.
          </p>
        </motion.div>

        {/* Card 6: Precipitation */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col justify-between hover:bg-white/[0.07] transition-all shadow-xl shadow-black/20"
        >
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-sky-400" />
                Precipitation
              </span>
              <span className="text-xs font-bold text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-full border border-cyan-400/20">
                {current.precipitationProb}% Chance
              </span>
            </div>

            <div className="text-3xl font-bold text-white mb-2">
              {formatPrecipitation(current.precipitation, unit)}
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Total liquid volume of rainfall accumulated over the latest observation period.
          </p>
        </motion.div>

      </div>
    </section>
  );
};
