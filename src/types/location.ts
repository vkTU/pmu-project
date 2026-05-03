export type LocationSource = 'local' | 'online' | 'current' | 'favorite';

export type LocationType = 'city' | 'town' | 'village' | 'unknown';

export type AppLocation = {
  id: string;
  name: string;
  country: string;
  region?: string;
  municipality?: string;
  latitude: number;
  longitude: number;
  source: LocationSource;
  type?: LocationType;
};

export type LocalSettlement = {
  id: string;
  name: string;
  country: string;
  region: string;
  municipality: string;
  latitude: number;
  longitude: number;
  type: LocationType;
};
