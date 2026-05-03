import { useCallback, useState } from 'react';
import * as Location from 'expo-location';

import { SOFIA_CITY } from '../data/cities';
import { AppLocation } from '../types/location';

type CurrentLocationResult = {
  location: AppLocation;
  usedFallback: boolean;
  message: string | null;
};

export function useCurrentLocation() {
  const [isLoadingCurrentLocation, setIsLoadingCurrentLocation] = useState(false);
  const [currentLocationMessage, setCurrentLocationMessage] = useState<string | null>(null);

  const getCurrentLocation = useCallback(async (): Promise<CurrentLocationResult> => {
    setIsLoadingCurrentLocation(true);
    setCurrentLocationMessage(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        const message = 'Няма разрешение за достъп до местоположението. Показва се София.';
        setCurrentLocationMessage(message);
        return {
          location: SOFIA_CITY,
          usedFallback: true,
          message,
        };
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const location: AppLocation = {
        id: `current-${position.coords.latitude.toFixed(4)}-${position.coords.longitude.toFixed(4)}`,
        name: 'Моето местоположение',
        country: 'Текущо местоположение',
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        source: 'current',
        type: 'unknown',
      };

      return {
        location,
        usedFallback: false,
        message: null,
      };
    } catch {
      const message = 'Местоположението не може да бъде определено. Показва се София.';
      setCurrentLocationMessage(message);
      return {
        location: SOFIA_CITY,
        usedFallback: true,
        message,
      };
    } finally {
      setIsLoadingCurrentLocation(false);
    }
  }, []);

  return {
    isLoadingCurrentLocation,
    currentLocationMessage,
    getCurrentLocation,
  };
}
