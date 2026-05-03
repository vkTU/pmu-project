import { useEffect, useMemo, useState } from 'react';

import {
  generateAiClothingAdvice,
  generateFallbackClothingAdvice,
} from '../advice/clothingAdvice';
import { ClothingAdvice, ClothingAdviceInput } from '../types/advice';
import { WeatherData } from '../types/weather';

type AiAdviceState = {
  key: string;
  advice: ClothingAdvice;
};

function createAdviceKey(weather: WeatherData): string {
  return [
    weather.cityName,
    weather.currentTemperature,
    weather.weatherCode,
    weather.windSpeed,
    weather.relativeHumidity,
    weather.forecast[0]?.precipitationProbability ?? 'none',
  ].join(':');
}

function createAdviceInput(weather: WeatherData): ClothingAdviceInput {
  return {
    cityName: weather.cityName,
    weather,
  };
}

export function useClothingAdvice(weather: WeatherData | null) {
  const [aiAdviceState, setAiAdviceState] = useState<AiAdviceState | null>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const adviceKey = weather ? createAdviceKey(weather) : null;
  const fallbackAdvice = useMemo(() => {
    if (!weather) {
      return null;
    }

    return generateFallbackClothingAdvice(createAdviceInput(weather));
  }, [weather]);

  useEffect(() => {
    let isMounted = true;

    async function loadAdvice() {
      if (!weather) {
        setAiAdviceState(null);
        setPendingKey(null);
        return;
      }

      const currentKey = createAdviceKey(weather);
      setAiAdviceState(null);
      setPendingKey(currentKey);
      const nextAdvice = await generateAiClothingAdvice(createAdviceInput(weather));

      if (isMounted) {
        if (nextAdvice) {
          setAiAdviceState({
            key: currentKey,
            advice: nextAdvice,
          });
        }

        setPendingKey(null);
      }
    }

    void loadAdvice();

    return () => {
      isMounted = false;
    };
  }, [weather]);

  if (!fallbackAdvice || !adviceKey) {
    return null;
  }

  if (aiAdviceState?.key === adviceKey) {
    return aiAdviceState.advice;
  }

  return {
    ...fallbackAdvice,
    isAiPending: pendingKey === adviceKey,
  };
}
