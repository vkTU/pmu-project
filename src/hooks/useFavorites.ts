import { useCallback, useEffect, useState } from 'react';

import {
  clearStoredDefaultLocation,
  getStoredDefaultLocation,
  getStoredFavorites,
  saveStoredDefaultLocation,
  saveStoredFavorites,
} from '../storage/favoritesStorage';
import { AppLocation } from '../types/location';

function toFavoriteLocation(location: AppLocation): AppLocation {
  return {
    ...location,
    source: 'favorite',
  };
}

function toStoredDefaultLocation(location: AppLocation): AppLocation {
  if (location.source === 'current') {
    return {
      ...location,
      source: 'current',
    };
  }

  return toFavoriteLocation(location);
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<AppLocation[]>([]);
  const [defaultLocation, setDefaultLocationState] = useState<AppLocation | null>(null);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(true);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    setFavoritesError(null);

    try {
      const [nextFavorites, nextDefaultLocation] = await Promise.all([
        getStoredFavorites(),
        getStoredDefaultLocation(),
      ]);
      setFavorites(nextFavorites);
      setDefaultLocationState(nextDefaultLocation);
    } catch {
      setFavoritesError('Неуспешно зареждане на запазените места.');
    } finally {
      setIsLoadingFavorites(false);
    }
  }, []);

  useEffect(() => {
    void loadFavorites();
  }, [loadFavorites]);

  const isFavorite = useCallback(
    (location: AppLocation) => favorites.some((favorite) => favorite.id === location.id),
    [favorites],
  );

  const addFavorite = useCallback(async (location: AppLocation) => {
    if (location.source === 'current') {
      return;
    }

    const favoriteLocation = toFavoriteLocation(location);
    const nextFavorites = [
      favoriteLocation,
      ...favorites.filter((favorite) => favorite.id !== favoriteLocation.id),
    ];

    setFavorites(nextFavorites);
    await saveStoredFavorites(nextFavorites);
  }, [favorites]);

  const removeFavorite = useCallback(async (location: AppLocation) => {
    const nextFavorites = favorites.filter((favorite) => favorite.id !== location.id);

    setFavorites(nextFavorites);
    await saveStoredFavorites(nextFavorites);

    if (defaultLocation?.id === location.id) {
      setDefaultLocationState(null);
      await clearStoredDefaultLocation();
    }
  }, [defaultLocation, favorites]);

  const toggleFavorite = useCallback(async (location: AppLocation) => {
    if (location.source === 'current') {
      return;
    }

    if (isFavorite(location)) {
      await removeFavorite(location);
      return;
    }

    await addFavorite(location);
  }, [addFavorite, isFavorite, removeFavorite]);

  const setDefaultLocation = useCallback(async (location: AppLocation) => {
    const nextDefaultLocation = toStoredDefaultLocation(location);
    setDefaultLocationState(nextDefaultLocation);
    await saveStoredDefaultLocation(nextDefaultLocation);

    if (
      nextDefaultLocation.source !== 'current'
      && !favorites.some((favorite) => favorite.id === nextDefaultLocation.id)
    ) {
      const nextFavorites = [toFavoriteLocation(nextDefaultLocation), ...favorites];
      setFavorites(nextFavorites);
      await saveStoredFavorites(nextFavorites);
    }
  }, [favorites]);

  return {
    favorites,
    defaultLocation,
    isLoadingFavorites,
    favoritesError,
    loadFavorites,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    setDefaultLocation,
  };
}
