import { useCallback, useEffect, useState } from 'react';

import { fetchWeatherByCity } from '../api/weatherApi';
import { City } from '../types/city';
import { WeatherData } from '../types/weather';

type UseWeatherResult = {
  weather: WeatherData | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: (options?: { showRefreshIndicator?: boolean }) => Promise<void>;
};

const DEFAULT_ERROR_MESSAGE = 'Възникна грешка при зареждане на прогнозата.';

export function useWeather(city: City): UseWeatherResult {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const nextWeather = await fetchWeatherByCity(city);
        setWeather(nextWeather);
      } catch (caughtError) {
        const message =
          caughtError instanceof Error ? caughtError.message : DEFAULT_ERROR_MESSAGE;
        setError(message);
      } finally {
        if (refresh) {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    },
    [city],
  );

  useEffect(() => {
    void loadWeather();
  }, [loadWeather]);

  const refresh = useCallback(async (options?: { showRefreshIndicator?: boolean }) => {
    await loadWeather(options?.showRefreshIndicator ?? false);
  }, [loadWeather]);

  return {
    weather,
    isLoading,
    isRefreshing,
    error,
    refresh,
  };
}
