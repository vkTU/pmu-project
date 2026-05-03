import { ClothingAdviceInput } from '../types/advice';
import { getOrCreateAnonymousSession } from '../services/supabaseAuth';
import { SUPABASE_FUNCTION_URL } from '../services/supabaseClient';

const DEFAULT_TIMEOUT_MS = 4500;

type AiAdviceResponse = {
  advice?: unknown;
};

function getAdviceText(data: AiAdviceResponse): string | null {
  return typeof data.advice === 'string' && data.advice.trim().length > 0
    ? data.advice.trim()
    : null;
}

export async function fetchAiAdvice(
  input: ClothingAdviceInput,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<string | null> {
  const accessToken = await getOrCreateAnonymousSession();

  if (!accessToken) {
    return null;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(SUPABASE_FUNCTION_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        weather: {
          cityName: input.cityName,
          temperature: input.weather.currentTemperature,
          condition: input.weather.conditionLabel,
          windSpeed: input.weather.windSpeed,
          humidity: input.weather.relativeHumidity,
          rainProbability: input.weather.forecast[0]?.precipitationProbability,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    return getAdviceText((await response.json()) as AiAdviceResponse);
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
