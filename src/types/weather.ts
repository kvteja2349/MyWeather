export type UnitSystem = 'metric' | 'imperial';

export type WeatherCategory = 'clear' | 'cloudy' | 'rain' | 'snow' | 'storm' | 'fog';

export interface GeoLocation {
  id: number | string;
  name: string;
  country: string;
  admin1?: string; // State/Province
  latitude: number;
  longitude: number;
  timezone: string;
  countryCode?: string;
}

export interface WeatherCondition {
  code: number;
  label: string;
  category: WeatherCategory;
  isDay: boolean;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  condition: WeatherCondition;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  visibility: number;
  uvIndex: number;
  precipitationProb: number;
  precipitation: number;
  isDay: boolean;
  highTemp: number;
  lowTemp: number;
  sunrise: string; // ISO string
  sunset: string; // ISO string
  time: string; // ISO string
}

export interface HourlyForecast {
  time: string; // ISO string
  displayTime: string; // "14:00" or "2 PM"
  temperature: number;
  apparentTemperature: number;
  condition: WeatherCondition;
  precipitationProbability: number;
  precipitation: number;
  windSpeed: number;
  windDirection: number;
  humidity: number;
  uvIndex: number;
  isPast: boolean;
  isCurrent: boolean;
}

export interface DailyForecast {
  date: string; // ISO string
  dayName: string; // "Today", "Mon", "Tue"
  condition: WeatherCondition;
  maxTemp: number;
  minTemp: number;
  precipitationProbability: number;
  precipitationSum: number;
  windSpeedMax: number;
  uvIndexMax: number;
  sunrise: string;
  sunset: string;
}

export interface NormalizedWeatherData {
  location: GeoLocation;
  current: CurrentWeather;
  past24Hours: HourlyForecast[];
  next24Hours: HourlyForecast[];
  allHourly: HourlyForecast[]; // Combined timeline (past 24h + next 24h)
  daily: DailyForecast[];
  lastUpdated: string;
  timezone: string;
}

export interface WeatherError {
  type: 'NOT_FOUND' | 'NETWORK_ERROR' | 'PERMISSION_DENIED' | 'LOCATION_UNAVAILABLE' | 'UNKNOWN';
  message: string;
  detail?: string;
}
