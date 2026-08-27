import type { WeatherCategory, WeatherCondition } from '../types/weather';

export interface WMOMapping {
  label: string;
  category: WeatherCategory;
  dayIcon: string;
  nightIcon: string;
}

const WMO_MAP: Record<number, WMOMapping> = {
  0: { label: 'Clear Sky', category: 'clear', dayIcon: 'Sun', nightIcon: 'Moon' },
  1: { label: 'Mainly Clear', category: 'clear', dayIcon: 'SunDim', nightIcon: 'Moon' },
  2: { label: 'Partly Cloudy', category: 'cloudy', dayIcon: 'CloudSun', nightIcon: 'CloudMoon' },
  3: { label: 'Overcast', category: 'cloudy', dayIcon: 'Cloud', nightIcon: 'Cloud' },
  45: { label: 'Foggy', category: 'fog', dayIcon: 'CloudFog', nightIcon: 'CloudFog' },
  48: { label: 'Depositing Rime Fog', category: 'fog', dayIcon: 'CloudFog', nightIcon: 'CloudFog' },
  51: { label: 'Light Drizzle', category: 'rain', dayIcon: 'CloudDrizzle', nightIcon: 'CloudDrizzle' },
  53: { label: 'Moderate Drizzle', category: 'rain', dayIcon: 'CloudDrizzle', nightIcon: 'CloudDrizzle' },
  55: { label: 'Dense Drizzle', category: 'rain', dayIcon: 'CloudRain', nightIcon: 'CloudRain' },
  56: { label: 'Freezing Drizzle', category: 'rain', dayIcon: 'CloudSnow', nightIcon: 'CloudSnow' },
  57: { label: 'Dense Freezing Drizzle', category: 'rain', dayIcon: 'CloudSnow', nightIcon: 'CloudSnow' },
  61: { label: 'Slight Rain', category: 'rain', dayIcon: 'CloudRain', nightIcon: 'CloudRain' },
  63: { label: 'Moderate Rain', category: 'rain', dayIcon: 'CloudRain', nightIcon: 'CloudRain' },
  65: { label: 'Heavy Rain', category: 'rain', dayIcon: 'CloudRainWind', nightIcon: 'CloudRainWind' },
  66: { label: 'Light Freezing Rain', category: 'rain', dayIcon: 'CloudSnow', nightIcon: 'CloudSnow' },
  67: { label: 'Heavy Freezing Rain', category: 'rain', dayIcon: 'CloudSnow', nightIcon: 'CloudSnow' },
  71: { label: 'Slight Snow', category: 'snow', dayIcon: 'CloudSnow', nightIcon: 'CloudSnow' },
  73: { label: 'Moderate Snow', category: 'snow', dayIcon: 'CloudSnow', nightIcon: 'CloudSnow' },
  75: { label: 'Heavy Snow', category: 'snow', dayIcon: 'Snowflake', nightIcon: 'Snowflake' },
  77: { label: 'Snow Grains', category: 'snow', dayIcon: 'Snowflake', nightIcon: 'Snowflake' },
  80: { label: 'Slight Rain Showers', category: 'rain', dayIcon: 'CloudSunRain', nightIcon: 'CloudMoonRain' },
  81: { label: 'Moderate Rain Showers', category: 'rain', dayIcon: 'CloudRain', nightIcon: 'CloudRain' },
  82: { label: 'Violent Rain Showers', category: 'rain', dayIcon: 'CloudRainWind', nightIcon: 'CloudRainWind' },
  85: { label: 'Slight Snow Showers', category: 'snow', dayIcon: 'CloudSnow', nightIcon: 'CloudSnow' },
  86: { label: 'Heavy Snow Showers', category: 'snow', dayIcon: 'Snowflake', nightIcon: 'Snowflake' },
  95: { label: 'Thunderstorm', category: 'storm', dayIcon: 'CloudLightning', nightIcon: 'CloudLightning' },
  96: { label: 'Thunderstorm & Hail', category: 'storm', dayIcon: 'CloudLightning', nightIcon: 'CloudLightning' },
  99: { label: 'Heavy Thunderstorm', category: 'storm', dayIcon: 'CloudLightning', nightIcon: 'CloudLightning' },
};

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherCondition {
  const mapping = WMO_MAP[code] || {
    label: 'Unknown',
    category: 'cloudy',
    dayIcon: 'Cloud',
    nightIcon: 'Cloud',
  };

  return {
    code,
    label: mapping.label,
    category: mapping.category,
    isDay,
  };
}

export function getWMOIconName(code: number, isDay: boolean = true): string {
  const mapping = WMO_MAP[code] || { dayIcon: 'Cloud', nightIcon: 'Cloud' };
  return isDay ? mapping.dayIcon : mapping.nightIcon;
}
