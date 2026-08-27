import type { UnitSystem } from '../types/weather';

export function formatTemp(celsius: number, unit: UnitSystem, includeDegree = true): string {
  const rounded = Math.round(unit === 'imperial' ? (celsius * 9) / 5 + 32 : celsius);
  return `${rounded}${includeDegree ? '°' : ''}`;
}

export function formatWindSpeed(kmh: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const mph = Math.round(kmh * 0.621371);
    return `${mph} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatPrecipitation(mm: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const inches = (mm * 0.0393701).toFixed(2);
    return `${inches} in`;
  }
  return `${mm.toFixed(1)} mm`;
}

export function formatPressure(hpa: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const inHg = (hpa * 0.02953).toFixed(2);
    return `${inHg} inHg`;
  }
  return `${Math.round(hpa)} hPa`;
}

export function formatVisibility(km: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const miles = Math.round(km * 0.621371);
    return `${miles} mi`;
  }
  return `${Math.round(km)} km`;
}

export function getWindDirectionCardinal(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return directions[index];
}

export function getUVDescription(uv: number): { text: string; colorClass: string; barPercent: number } {
  const rounded = Math.round(uv * 10) / 10;
  const barPercent = Math.min(Math.max((uv / 11) * 100, 5), 100);

  if (rounded <= 2) return { text: 'Low', colorClass: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20', barPercent };
  if (rounded <= 5) return { text: 'Moderate', colorClass: 'text-amber-400 bg-amber-400/10 border-amber-400/20', barPercent };
  if (rounded <= 7) return { text: 'High', colorClass: 'text-orange-400 bg-orange-400/10 border-orange-400/20', barPercent };
  if (rounded <= 10) return { text: 'Very High', colorClass: 'text-rose-400 bg-rose-400/10 border-rose-400/20', barPercent };
  return { text: 'Extreme', colorClass: 'text-purple-400 bg-purple-400/10 border-purple-400/20', barPercent };
}
