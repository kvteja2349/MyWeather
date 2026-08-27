import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Thermometer, Droplets, Wind, LineChart } from 'lucide-react';
import type { HourlyForecast, UnitSystem } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface WeatherChartProps {
  hourlyData: HourlyForecast[];
  unit: UnitSystem;
}

type ChartMetric = 'temperature' | 'precipitation' | 'wind';

export const WeatherChart: React.FC<WeatherChartProps> = ({ hourlyData, unit }) => {
  const [metric, setMetric] = useState<ChartMetric>('temperature');

  // Format data for Recharts chart
  const chartData = hourlyData.map((item) => {
    const rawTemp = item.temperature;
    const tempValue = unit === 'imperial' ? Math.round((rawTemp * 9) / 5 + 32) : Math.round(rawTemp);
    const rawWind = item.windSpeed;
    const windValue = unit === 'imperial' ? Math.round(rawWind * 0.621371) : Math.round(rawWind);

    return {
      time: item.displayTime,
      fullTime: item.time,
      isCurrent: item.isCurrent,
      isPast: item.isPast,
      temperature: tempValue,
      apparentTemp: unit === 'imperial' ? Math.round((item.apparentTemperature * 9) / 5 + 32) : Math.round(item.apparentTemperature),
      precipitationProb: item.precipitationProbability,
      precipitationAmount: item.precipitation,
      windSpeed: windValue,
      condition: item.condition,
      humidity: item.humidity,
    };
  });

  const currentItem = chartData.find((d) => d.isCurrent) || chartData[Math.floor(chartData.length / 2)];

  // Dynamic colors based on active metric
  const getMetricConfig = () => {
    switch (metric) {
      case 'temperature':
        return {
          title: `Temperature (${unit === 'imperial' ? '°F' : '°C'})`,
          dataKey: 'temperature',
          stroke: '#38bdf8', // Sky 400
          fillGradientStart: 'rgba(56, 189, 248, 0.4)',
          fillGradientEnd: 'rgba(56, 189, 248, 0.0)',
          unitLabel: '°',
        };
      case 'precipitation':
        return {
          title: 'Rain Probability (%)',
          dataKey: 'precipitationProb',
          stroke: '#818cf8', // Indigo 400
          fillGradientStart: 'rgba(129, 140, 248, 0.4)',
          fillGradientEnd: 'rgba(129, 140, 248, 0.0)',
          unitLabel: '%',
        };
      case 'wind':
        return {
          title: `Wind Speed (${unit === 'imperial' ? 'mph' : 'km/h'})`,
          dataKey: 'windSpeed',
          stroke: '#34d399', // Emerald 400
          fillGradientStart: 'rgba(52, 211, 153, 0.4)',
          fillGradientEnd: 'rgba(52, 211, 153, 0.0)',
          unitLabel: unit === 'imperial' ? ' mph' : ' km/h',
        };
    }
  };

  const config = getMetricConfig();

  // Custom Glass Tooltip for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0F1420]/95 border border-white/20 p-3.5 rounded-2xl shadow-2xl backdrop-blur-2xl text-xs space-y-2 z-50">
          <div className="flex items-center justify-between gap-4 text-slate-300 pb-1 border-b border-white/10">
            <span className="font-semibold">{data.time}</span>
            {data.isCurrent && (
              <span className="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/20">
                Now
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <WeatherIcon code={data.condition.code} isDay={data.condition.isDay} className="w-6 h-6" />
            <div>
              <div className="font-bold text-white text-base">
                {metric === 'temperature' && `${data.temperature}°`}
                {metric === 'precipitation' && `${data.precipitationProb}%`}
                {metric === 'wind' && `${data.windSpeed} ${unit === 'imperial' ? 'mph' : 'km/h'}`}
              </div>
              <div className="text-slate-400 text-[11px]">{data.condition.label}</div>
            </div>
          </div>

          <div className="pt-1 text-[10px] text-slate-400 flex justify-between gap-3">
            <span>Feels like: <strong className="text-slate-200">{data.apparentTemp}°</strong></span>
            <span>Humidity: <strong className="text-slate-200">{data.humidity}%</strong></span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="w-full my-8">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 p-6 md:p-8 shadow-2xl shadow-black/30"
      >
        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
              <LineChart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                24-Hour Trend Visualization
              </h2>
              <p className="text-xs md:text-sm text-slate-400">
                Interactive metrics curve across past hours & future forecast
              </p>
            </div>
          </div>

          {/* Metric Selector Pills */}
          <div className="flex items-center bg-white/[0.06] p-1 rounded-2xl border border-white/10 backdrop-blur-md">
            <button
              onClick={() => setMetric('temperature')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                metric === 'temperature'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Thermometer className="w-3.5 h-3.5" />
              <span>Temp</span>
            </button>

            <button
              onClick={() => setMetric('precipitation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                metric === 'precipitation'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Rain</span>
            </button>

            <button
              onClick={() => setMetric('wind')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                metric === 'wind'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Wind</span>
            </button>
          </div>
        </div>

        {/* Chart Render Area */}
        <div className="h-64 sm:h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={config.stroke} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={config.stroke} stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <XAxis
                dataKey="time"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}${config.unitLabel}`}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* Current Time Vertical Marker Line */}
              {currentItem && (
                <ReferenceLine
                  x={currentItem.time}
                  stroke="#38bdf8"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  label={{
                    value: 'Now',
                    position: 'top',
                    fill: '#38bdf8',
                    fontSize: 10,
                    fontWeight: 'bold',
                  }}
                />
              )}

              <Area
                type="monotone"
                dataKey={config.dataKey}
                stroke={config.stroke}
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#chartGradient)"
                animationDuration={800}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </section>
  );
};
