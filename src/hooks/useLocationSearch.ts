import { useCallback, useMemo, useState } from 'react';

import { searchLocationsOnline } from '../api/geocodingApi';
import { AppLocation } from '../types/location';
import { searchLocalSettlements } from '../utils/settlementSearch';

export function useLocationSearch() {
  const [query, setQueryState] = useState('');
  const [onlineResults, setOnlineResults] = useState<AppLocation[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const localResults = useMemo(() => searchLocalSettlements(query), [query]);

  const setQuery = useCallback((nextQuery: string) => {
    setQueryState(nextQuery);
    setOnlineResults([]);
    setSearchError(null);
  }, []);

  const searchOnline = useCallback(async () => {
    setSearchError(null);
    setIsSearchingOnline(true);

    try {
      const results = await searchLocationsOnline(query);
      setOnlineResults(results);
      if (results.length === 0) {
        setSearchError('Не са намерени онлайн резултати за тази локация.');
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Възникна грешка при онлайн търсенето.';
      setSearchError(message);
    } finally {
      setIsSearchingOnline(false);
    }
  }, [query]);

  const clearSearch = useCallback(() => {
    setQueryState('');
    setOnlineResults([]);
    setSearchError(null);
  }, []);

  return {
    query,
    setQuery,
    localResults,
    onlineResults,
    isSearchingOnline,
    searchError,
    searchOnline,
    clearSearch,
  };
}
