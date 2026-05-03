function toRoundedValue(value: number): number {
  return Math.round(value);
}

export function formatTemperature(value: number): string {
  return `${toRoundedValue(value)}°C`;
}

export function formatHumidity(value: number): string {
  return `${toRoundedValue(value)}%`;
}

export function formatWindSpeed(value: number): string {
  return `${toRoundedValue(value)} км/ч`;
}

export function formatForecastDate(date: string): string {
  try {
    return new Date(`${date}T12:00:00`).toLocaleDateString('bg-BG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  } catch {
    return date;
  }
}
