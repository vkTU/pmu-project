import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppLocation } from '../types/location';

export type RootStackParamList = {
  Home: undefined;
  Cities: undefined;
  CityDetails: { location: AppLocation };
  Favorites: undefined;
  About: undefined;
  Settings: undefined;
};

export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type CitiesScreenProps = NativeStackScreenProps<RootStackParamList, 'Cities'>;
export type CityDetailsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'CityDetails'
>;
export type FavoritesScreenProps = NativeStackScreenProps<RootStackParamList, 'Favorites'>;
export type AboutScreenProps = NativeStackScreenProps<RootStackParamList, 'About'>;
export type SettingsScreenProps = NativeStackScreenProps<RootStackParamList, 'Settings'>;
