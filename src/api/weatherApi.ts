import { City } from '../types/city';
import { WeatherApiResponse, WeatherData } from '../types/weather';
import { getWeatherConditionLabel } from '../utils/weatherCode';

const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
const INCOMPLETE_DATA_ERROR = 'Получени са непълни метеорологични данни.';

type HourlyWeatherApiData = NonNullable<WeatherApiResponse['hourly']>;

function buildWeatherUrl(city: City): string {
  const params = new URLSearchParams({
    latitude: city.latitude.toString(),
    longitude: city.longitude.toString(),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    hourly: 'temperature_2m',
    forecast_days: '16',
    timezone: 'auto',
  });

  return `${WEATHER_API_URL}?${params.toString()}`;
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isStringArrayWithMinimumLength(value: unknown, minLength: number): value is string[] {
  return (
    Array.isArray(value) &&
    value.length >= minLength &&
    value.slice(0, minLength).every((item) => typeof item === 'string' && item.length > 0)
  );
}

function isNumberArrayWithMinimumLength(value: unknown, minLength: number): value is number[] {
  return (
    Array.isArray(value) &&
    value.length >= minLength &&
    value.slice(0, minLength).every((item) => isNumber(item))
  );
}

function isOptionalArray(value: unknown): value is unknown[] | undefined {
  return value === undefined || Array.isArray(value);
}

function getOptionalNumber(value: unknown): number | undefined {
  return isNumber(value) ? value : undefined;
}

function hasValidCurrentData(
  current: WeatherApiResponse['current'] | undefined,
): current is WeatherApiResponse['current'] {
  return (
    !!current &&
    isNumber(current.temperature_2m) &&
    isNumber(current.relative_humidity_2m) &&
    isNumber(current.wind_speed_10m) &&
    isNumber(current.weather_code)
  );
}

function hasValidDailyData(
  daily: WeatherApiResponse['daily'] | undefined,
): daily is WeatherApiResponse['daily'] {
  return (
    !!daily &&
    isStringArrayWithMinimumLength(daily.time, 3) &&
    isNumberArrayWithMinimumLength(daily.temperature_2m_max, 3) &&
    isNumberArrayWithMinimumLength(daily.temperature_2m_min, 3) &&
    isNumberArrayWithMinimumLength(daily.weather_code, 3) &&
    isOptionalArray(daily.precipitation_probability_max)
  );
}

function hasValidHourlyData(hourly: unknown): hourly is HourlyWeatherApiData {
  const hourlyData = hourly as Partial<HourlyWeatherApiData> | undefined;

  return (
    !!hourlyData &&
    Array.isArray(hourlyData.time) &&
    Array.isArray(hourlyData.temperature_2m) &&
    hourlyData.time.length === hourlyData.temperature_2m.length &&
    hourlyData.time.every((item) => typeof item === 'string' && item.length > 0) &&
    hourlyData.temperature_2m.every((item) => isNumber(item))
  );
}

function mapForecastDay(data: WeatherApiResponse, index: number) {
  const weatherCode = data.daily.weather_code[index];

  return {
    date: data.daily.time[index],
    minTemperature: data.daily.temperature_2m_min[index],
    maxTemperature: data.daily.temperature_2m_max[index],
    weatherCode,
    conditionLabel: getWeatherConditionLabel(weatherCode),
    precipitationProbability: getOptionalNumber(data.daily.precipitation_probability_max?.[index]),
  };
}

function getCalendarForecastLength(daily: WeatherApiResponse['daily']): number {
  return Math.min(
    daily.time.length,
    daily.temperature_2m_max.length,
    daily.temperature_2m_min.length,
    daily.weather_code.length,
    16,
  );
}

function mapHourlyTemperature(hourly: WeatherApiResponse['hourly'] | undefined) {
  if (!hasValidHourlyData(hourly)) {
    return [];
  }

  const validHourly = hourly;

  return validHourly.time.map((time, index) => ({
    time,
    temperature: validHourly.temperature_2m[index],
  }));
}

export async function fetchWeatherByCity(city: City): Promise<WeatherData> {
  const response = await fetch(buildWeatherUrl(city));

  if (!response.ok) {
    throw new Error('Неуспешна връзка с Open-Meteo API.');
  }

  const data = (await response.json()) as WeatherApiResponse;

  if (
    !hasValidCurrentData(data.current) ||
    !hasValidDailyData(data.daily)
  ) {
    throw new Error(INCOMPLETE_DATA_ERROR);
  }

  const calendarForecastLength = getCalendarForecastLength(data.daily);

  return {
    cityName: city.name,
    currentTemperature: data.current.temperature_2m,
    relativeHumidity: data.current.relative_humidity_2m,
    windSpeed: data.current.wind_speed_10m,
    weatherCode: data.current.weather_code,
    conditionLabel: getWeatherConditionLabel(data.current.weather_code),
    forecast: data.daily.time.slice(0, 3).map((_, index) => mapForecastDay(data, index)),
    calendarForecast: data.daily.time
      .slice(0, calendarForecastLength)
      .map((_, index) => mapForecastDay(data, index)),
    hourlyTemperature: mapHourlyTemperature(data.hourly),
  };
}
