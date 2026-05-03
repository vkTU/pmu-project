import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppLocation, LocationSource, LocationType } from '../types/location';

const FAVORITES_KEY = 'weather-coursework:favorites';
const DEFAULT_LOCATION_KEY = 'weather-coursework:default-location';

const VALID_SOURCES: LocationSource[] = ['local', 'online', 'current', 'favorite'];
const VALID_TYPES: LocationType[] = ['city', 'town', 'village', 'unknown'];

function isFiniteCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function sanitizeLocation(value: unknown): AppLocation | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const location = value as Partial<AppLocation>;

  if (
    typeof location.id !== 'string' ||
    typeof location.name !== 'string' ||
    typeof location.country !== 'string' ||
    !isFiniteCoordinate(location.latitude) ||
    !isFiniteCoordinate(location.longitude) ||
    !location.source ||
    !VALID_SOURCES.includes(location.source)
  ) {
    return null;
  }

  return {
    id: location.id,
    name: location.name,
    country: location.country,
    region: typeof location.region === 'string' ? location.region : undefined,
    municipality:
      typeof location.municipality === 'string' ? location.municipality : undefined,
    latitude: location.latitude,
    longitude: location.longitude,
    source: location.source,
    type: location.type && VALID_TYPES.includes(location.type) ? location.type : 'unknown',
  };
}

export async function getStoredFavorites(): Promise<AppLocation[]> {
  const rawValue = await AsyncStorage.getItem(FAVORITES_KEY);
  if (!rawValue) {
    return [];
  }

  try {
    const parsedValue = JSON.parse(rawValue);
    return Array.isArray(parsedValue)
      ? parsedValue.flatMap((item) => {
          const location = sanitizeLocation(item);
          return location ? [location] : [];
        })
      : [];
  } catch {
    return [];
  }
}

export async function saveStoredFavorites(favorites: AppLocation[]): Promise<void> {
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export async function getStoredDefaultLocation(): Promise<AppLocation | null> {
  const rawValue = await AsyncStorage.getItem(DEFAULT_LOCATION_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    return sanitizeLocation(JSON.parse(rawValue));
  } catch {
    return null;
  }
}

export async function saveStoredDefaultLocation(location: AppLocation): Promise<void> {
  await AsyncStorage.setItem(DEFAULT_LOCATION_KEY, JSON.stringify(location));
}

export async function clearStoredDefaultLocation(): Promise<void> {
  await AsyncStorage.removeItem(DEFAULT_LOCATION_KEY);
}
