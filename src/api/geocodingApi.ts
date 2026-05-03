import { AppLocation } from '../types/location';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';

type OpenMeteoGeocodingResult = {
  id?: number;
  name?: string;
  latitude?: number;
  longitude?: number;
  country?: string;
  admin1?: string;
  admin2?: string;
};

type OpenMeteoGeocodingResponse = {
  results?: OpenMeteoGeocodingResult[];
};

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export async function searchLocationsOnline(query: string): Promise<AppLocation[]> {
  const trimmedQuery = query.trim();

  if (trimmedQuery.length < 2) {
    return [];
  }

  const params = new URLSearchParams({
    name: trimmedQuery,
    count: '10',
    language: 'bg',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_API_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error('Неуспешно онлайн търсене на локация.');
  }

  const data = (await response.json()) as OpenMeteoGeocodingResponse;

  if (!data.results) {
    return [];
  }

  return data.results
    .filter((item) => item.name && isNumber(item.latitude) && isNumber(item.longitude))
    .map((item) => ({
      id: `online-${item.id ?? `${item.name}-${item.latitude}-${item.longitude}`}`,
      name: item.name ?? 'Непозната локация',
      country: item.country ?? 'Непозната държава',
      region: item.admin1,
      municipality: item.admin2,
      latitude: item.latitude ?? 0,
      longitude: item.longitude ?? 0,
      source: 'online',
      type: 'unknown',
    }));
}
