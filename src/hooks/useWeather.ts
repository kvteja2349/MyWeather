import { useState, useEffect, useCallback, useRef } from 'react';
import type { GeoLocation, NormalizedWeatherData, UnitSystem, WeatherError } from '../types/weather';
import { DEFAULT_LOCATION, fetchWeatherData, getLocationFromCoords } from '../services/weatherService';

const UNIT_STORAGE_KEY = 'weather_app_unit_system';
const RECENTS_STORAGE_KEY = 'weather_app_recent_locations';
const LAST_LOCATION_KEY = 'weather_app_last_location';

export function useWeather() {
  const [unit, setUnitState] = useState<UnitSystem>(() => {
    const saved = localStorage.getItem(UNIT_STORAGE_KEY);
    return saved === 'imperial' ? 'imperial' : 'metric';
  });

  const [location, setLocation] = useState<GeoLocation>(() => {
    const saved = localStorage.getItem(LAST_LOCATION_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // invalid JSON
      }
    }
    return DEFAULT_LOCATION;
  });

  const [recentLocations, setRecentLocations] = useState<GeoLocation[]>(() => {
    const saved = localStorage.getItem(RECENTS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [weatherData, setWeatherData] = useState<NormalizedWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [error, setError] = useState<WeatherError | null>(null);

  const fetchRef = useRef<number>(0);

  const toggleUnit = useCallback(() => {
    setUnitState((prev) => {
      const next = prev === 'metric' ? 'imperial' : 'metric';
      localStorage.setItem(UNIT_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const addRecentLocation = useCallback((loc: GeoLocation) => {
    setRecentLocations((prev) => {
      const filtered = prev.filter((item) => item.name.toLowerCase() !== loc.name.toLowerCase());
      const updated = [loc, ...filtered].slice(0, 5);
      localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const loadWeather = useCallback(async (loc: GeoLocation) => {
    const fetchId = ++fetchRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchWeatherData(loc);
      if (fetchId === fetchRef.current) {
        setWeatherData(data);
        setLocation(data.location);
        localStorage.setItem(LAST_LOCATION_KEY, JSON.stringify(data.location));
        addRecentLocation(data.location);
      }
    } catch (err: any) {
      if (fetchId === fetchRef.current) {
        if (err?.type) {
          setError(err);
        } else {
          setError({
            type: 'UNKNOWN',
            message: 'Unable to load weather data',
            detail: err?.message || 'An unexpected error occurred.',
          });
        }
      }
    } finally {
      if (fetchId === fetchRef.current) {
        setIsLoading(false);
      }
    }
  }, [addRecentLocation]);

  const selectLocation = useCallback((loc: GeoLocation) => {
    loadWeather(loc);
  }, [loadWeather]);

  const requestUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError({
        type: 'LOCATION_UNAVAILABLE',
        message: 'Geolocation is not supported by your browser',
        detail: 'Please search for your city using the search bar above.',
      });
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const userLoc = await getLocationFromCoords(lat, lon);
          await loadWeather(userLoc);
        } catch (err) {
          setError({
            type: 'LOCATION_UNAVAILABLE',
            message: 'Could not determine location name',
            detail: 'Failed to reverse-geocode your coordinates.',
          });
        } finally {
          setIsLocating(false);
        }
      },
      (geoError) => {
        setIsLocating(false);
        let detail = 'Please check your location permission settings or search manually.';
        if (geoError.code === geoError.PERMISSION_DENIED) {
          detail = 'Location access was denied. You can enable permissions in browser settings or use search.';
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          detail = 'Location position unavailable. Please try again or search manually.';
        } else if (geoError.code === geoError.TIMEOUT) {
          detail = 'Location request timed out. Please try again.';
        }
        setError({
          type: 'PERMISSION_DENIED',
          message: 'Location access unavailable',
          detail,
        });
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, [loadWeather]);

  // Initial load
  useEffect(() => {
    loadWeather(location);
  }, []);

  // Auto refresh every 10 minutes (600,000 ms)
  useEffect(() => {
    const interval = setInterval(() => {
      if (location) {
        loadWeather(location);
      }
    }, 600000);
    return () => clearInterval(interval);
  }, [location, loadWeather]);

  return {
    weatherData,
    location,
    unit,
    isLoading,
    isLocating,
    error,
    recentLocations,
    toggleUnit,
    selectLocation,
    requestUserLocation,
    refresh: () => loadWeather(location),
  };
}
