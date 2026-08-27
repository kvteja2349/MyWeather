import type {
  DailyForecast,
  GeoLocation,
  HourlyForecast,
  NormalizedWeatherData,
  WeatherError,
} from '../types/weather';
import { getWeatherCondition } from '../utils/wmoCodes';
import { formatTimeInTimezone } from '../utils/timeFormat';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
const REVERSE_GEOCODE_API_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

// Default fallback location: New York (if geolocation denied or no default)
export const DEFAULT_LOCATION: GeoLocation = {
  id: 5128581,
  name: 'New York',
  country: 'United States',
  admin1: 'New York',
  latitude: 40.71427,
  longitude: -74.00597,
  timezone: 'America/New_York',
  countryCode: 'US',
};

export async function searchLocations(query: string): Promise<GeoLocation[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `${GEOCODING_API_URL}?name=${encodeURIComponent(query.trim())}&count=8&language=en&format=json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Geocoding failed with status: ${response.status}`);
    }

    const data = await response.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id || `${item.latitude}-${item.longitude}`,
      name: item.name,
      country: item.country || '',
      admin1: item.admin1 || item.admin2 || '',
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone || 'auto',
      countryCode: item.country_code || '',
    }));
  } catch (error) {
    console.error('Error fetching location suggestions:', error);
    return [];
  }
}

export async function getLocationFromCoords(latitude: number, longitude: number): Promise<GeoLocation> {
  try {
    const url = `${REVERSE_GEOCODE_API_URL}?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const response = await fetch(url);

    if (response.ok) {
      const data = await response.json();
      const cityName = data.city || data.locality || data.principalSubdivision || 'Current Location';
      const country = data.countryName || '';
      const state = data.principalSubdivision || '';

      return {
        id: `geo-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
        name: cityName,
        country,
        admin1: state,
        latitude,
        longitude,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
        countryCode: data.countryCode || '',
      };
    }
  } catch (error) {
    console.warn('Reverse geocoding failed, falling back to coordinate name:', error);
  }

  return {
    id: `geo-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
    name: 'Current Location',
    country: '',
    latitude,
    longitude,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
  };
}

export async function fetchWeatherData(location: GeoLocation): Promise<NormalizedWeatherData> {
  try {
    const params = new URLSearchParams({
      latitude: location.latitude.toString(),
      longitude: location.longitude.toString(),
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'is_day',
        'precipitation',
        'weather_code',
        'surface_pressure',
        'wind_speed_10m',
        'wind_direction_10m',
      ].join(','),
      hourly: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'precipitation_probability',
        'precipitation',
        'weather_code',
        'surface_pressure',
        'visibility',
        'wind_speed_10m',
        'wind_direction_10m',
        'uv_index',
      ].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'sunrise',
        'sunset',
        'uv_index_max',
        'precipitation_sum',
        'precipitation_probability_max',
        'wind_speed_10m_max',
      ].join(','),
      past_days: '1',
      forecast_days: '7',
      timezone: 'auto',
    });

    const response = await fetch(`${WEATHER_API_URL}?${params.toString()}`);

    if (!response.ok) {
      if (response.status === 429) {
        const error: WeatherError = {
          type: 'NETWORK_ERROR',
          message: 'Rate limit exceeded',
          detail: 'Too many requests. Please wait a moment and try again.',
        };
        throw error;
      }
      const error: WeatherError = {
        type: 'NETWORK_ERROR',
        message: 'Weather service unavailable',
        detail: `The weather server returned status ${response.status}.`,
      };
      throw error;
    }

    const data = await response.json();
    const resolvedTimezone = data.timezone || location.timezone || 'UTC';

    // Update location timezone if auto-resolved
    const updatedLocation = {
      ...location,
      timezone: resolvedTimezone,
    };

    // Current weather
    const currentData = data.current || {};
    const currentTimeIso = currentData.time || new Date().toISOString();
    const isDay = Boolean(currentData.is_day ?? 1);
    const currentCode = currentData.weather_code ?? 0;
    const currentCondition = getWeatherCondition(currentCode, isDay);

    // Today's high/low & sunrise/sunset from daily[0] or daily[1]
    const dailyTimes = data.daily?.time || [];
    // Find today's date in local timezone ISO string (YYYY-MM-DD)
    const todayIsoDate = currentTimeIso.split('T')[0];
    let todayDailyIdx = dailyTimes.findIndex((d: string) => d === todayIsoDate);
    if (todayDailyIdx === -1) todayDailyIdx = 1; // Default to index 1 when past_days=1

    const todayHigh = data.daily?.temperature_2m_max?.[todayDailyIdx] ?? currentData.temperature_2m ?? 0;
    const todayLow = data.daily?.temperature_2m_min?.[todayDailyIdx] ?? currentData.temperature_2m ?? 0;
    const sunriseIso = data.daily?.sunrise?.[todayDailyIdx] || '';
    const sunsetIso = data.daily?.sunset?.[todayDailyIdx] || '';

    // Process hourly forecasts (past 24h & future 24h)
    const hourlyTimes: string[] = data.hourly?.time || [];
    const hourlyTemps: number[] = data.hourly?.temperature_2m || [];
    const hourlyApparentTemps: number[] = data.hourly?.apparent_temperature || [];
    const hourlyCodes: number[] = data.hourly?.weather_code || [];
    const hourlyPrecipProb: number[] = data.hourly?.precipitation_probability || [];
    const hourlyPrecip: number[] = data.hourly?.precipitation || [];
    const hourlyWindSpeed: number[] = data.hourly?.wind_speed_10m || [];
    const hourlyWindDir: number[] = data.hourly?.wind_direction_10m || [];
    const hourlyHumidity: number[] = data.hourly?.relative_humidity_2m || [];
    const hourlyUv: number[] = data.hourly?.uv_index || [];
    const hourlyVisibility: number[] = data.hourly?.visibility || [];

    // Find the hourly index corresponding to the current weather time
    let currentHourlyIdx = hourlyTimes.findIndex((t) => t.slice(0, 13) === currentTimeIso.slice(0, 13));
    if (currentHourlyIdx === -1) {
      currentHourlyIdx = 24; // Default if past_days=1
    }

    const currentHourlyVisibility = hourlyVisibility[currentHourlyIdx]
      ? Math.round(hourlyVisibility[currentHourlyIdx] / 100) / 10
      : 10;
    const currentHourlyUv = hourlyUv[currentHourlyIdx] ?? 0;
    const currentPrecipProb = hourlyPrecipProb[currentHourlyIdx] ?? 0;

    const allHourly: HourlyForecast[] = hourlyTimes.map((timeIso, idx) => {
      const isPast = idx < currentHourlyIdx;
      const isCurrent = idx === currentHourlyIdx;

      // Determine day/night for hourly item based on sunrise/sunset
      const datePart = timeIso.split('T')[0];
      const dailyMatchIdx = dailyTimes.findIndex((d: string) => d === datePart);
      const itemSunrise = data.daily?.sunrise?.[dailyMatchIdx] || sunriseIso;
      const itemSunset = data.daily?.sunset?.[dailyMatchIdx] || sunsetIso;

      const itemTime = new Date(timeIso).getTime();
      const itemIsDay = itemSunrise && itemSunset
        ? itemTime >= new Date(itemSunrise).getTime() && itemTime <= new Date(itemSunset).getTime()
        : true;

      const code = hourlyCodes[idx] ?? 0;
      const displayTime = isCurrent
        ? 'Now'
        : formatTimeInTimezone(timeIso, resolvedTimezone, { hour: 'numeric', hour12: true });

      return {
        time: timeIso,
        displayTime,
        temperature: hourlyTemps[idx] ?? 0,
        apparentTemperature: hourlyApparentTemps[idx] ?? hourlyTemps[idx] ?? 0,
        condition: getWeatherCondition(code, itemIsDay),
        precipitationProbability: hourlyPrecipProb[idx] ?? 0,
        precipitation: hourlyPrecip[idx] ?? 0,
        windSpeed: hourlyWindSpeed[idx] ?? 0,
        windDirection: hourlyWindDir[idx] ?? 0,
        humidity: hourlyHumidity[idx] ?? 0,
        uvIndex: hourlyUv[idx] ?? 0,
        isPast,
        isCurrent,
      };
    });

    // Past 24 hours (inclusive of previous 24 points up to current)
    const pastStart = Math.max(0, currentHourlyIdx - 24);
    const past24Hours = allHourly.slice(pastStart, currentHourlyIdx + 1);

    // Next 24 hours (from current point onwards for 25 points)
    const next24Hours = allHourly.slice(currentHourlyIdx, currentHourlyIdx + 25);

    // Combined focus window: 24h past + 24h future = 48h timeline
    const focusTimeline = allHourly.slice(pastStart, Math.min(allHourly.length, currentHourlyIdx + 25));

    // Daily Forecast
    const daily: DailyForecast[] = dailyTimes.slice(todayDailyIdx, todayDailyIdx + 7).map((dateIso: string, i: number) => {
      const idx = todayDailyIdx + i;
      const dateObj = new Date(dateIso + 'T00:00:00');
      
      let dayName = 'Today';
      if (i === 1) dayName = 'Tomorrow';
      else if (i > 1) {
        dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: resolvedTimezone }).format(dateObj);
      }

      const code = data.daily?.weather_code?.[idx] ?? 0;

      return {
        date: dateIso,
        dayName,
        condition: getWeatherCondition(code, true),
        maxTemp: data.daily?.temperature_2m_max?.[idx] ?? 0,
        minTemp: data.daily?.temperature_2m_min?.[idx] ?? 0,
        precipitationProbability: data.daily?.precipitation_probability_max?.[idx] ?? 0,
        precipitationSum: data.daily?.precipitation_sum?.[idx] ?? 0,
        windSpeedMax: data.daily?.wind_speed_10m_max?.[idx] ?? 0,
        uvIndexMax: data.daily?.uv_index_max?.[idx] ?? 0,
        sunrise: data.daily?.sunrise?.[idx] || '',
        sunset: data.daily?.sunset?.[idx] || '',
      };
    });

    return {
      location: updatedLocation,
      current: {
        temperature: currentData.temperature_2m ?? 0,
        apparentTemperature: currentData.apparent_temperature ?? currentData.temperature_2m ?? 0,
        condition: currentCondition,
        humidity: currentData.relative_humidity_2m ?? 0,
        windSpeed: currentData.wind_speed_10m ?? 0,
        windDirection: currentData.wind_direction_10m ?? 0,
        pressure: currentData.surface_pressure ?? 1013,
        visibility: currentHourlyVisibility,
        uvIndex: currentHourlyUv,
        precipitationProb: currentPrecipProb,
        precipitation: currentData.precipitation ?? 0,
        isDay,
        highTemp: todayHigh,
        lowTemp: todayLow,
        sunrise: sunriseIso,
        sunset: sunsetIso,
        time: currentTimeIso,
      },
      past24Hours,
      next24Hours,
      allHourly: focusTimeline,
      daily,
      lastUpdated: new Date().toISOString(),
      timezone: resolvedTimezone,
    };
  } catch (error: any) {
    if (error?.type) throw error;
    console.error('Failed to fetch weather data:', error);
    const customError: WeatherError = {
      type: 'NETWORK_ERROR',
      message: 'Failed to load weather data',
      detail: 'Please check your internet connection and try again.',
    };
    throw customError;
  }
}
