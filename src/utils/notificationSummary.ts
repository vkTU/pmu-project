import { ClothingAdvice } from '../types/advice';
import { AppLocation } from '../types/location';
import { WeatherData } from '../types/weather';
import { formatTemperature } from './formatters';

function getFirstSentence(text: string): string {
  const firstSentence = text.split(/[.!?]/)[0]?.trim();

  return firstSentence || text.trim();
}

export function buildNotificationSummary(
  location: AppLocation,
  weather: WeatherData,
  advice: ClothingAdvice | null,
): string {
  const locationName = location.name || weather.cityName;
  const condition = weather.conditionLabel.toLowerCase();
  const adviceText = advice ? getFirstSentence(advice.text) : null;
  const weatherPart = `${locationName}: ${formatTemperature(weather.currentTemperature)}, ${condition}.`;

  if (!adviceText) {
    return `${weatherPart} Провери съвета за облекло за днес.`;
  }

  return `${weatherPart} ${adviceText}.`;
}
