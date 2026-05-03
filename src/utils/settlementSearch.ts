import settlements from '../data/settlements.bg.json';
import { AppLocation, LocalSettlement } from '../types/location';

const LOCAL_SETTLEMENTS = settlements as LocalSettlement[];

function normalizeSearchText(value: string): string {
  return value.trim().toLocaleLowerCase('bg-BG');
}

export function getLocalSettlements(): AppLocation[] {
  return LOCAL_SETTLEMENTS.map((settlement) => ({
    ...settlement,
    source: 'local',
  }));
}

export function searchLocalSettlements(query: string): AppLocation[] {
  const normalizedQuery = normalizeSearchText(query);

  if (normalizedQuery.length < 2) {
    return [];
  }

  return getLocalSettlements()
    .filter((settlement) => normalizeSearchText(settlement.name).includes(normalizedQuery))
    .slice(0, 12);
}

export function formatLocationSubtitle(location: AppLocation): string {
  const parts = [location.municipality, location.region, location.country].filter(Boolean);
  return parts.join(', ');
}
