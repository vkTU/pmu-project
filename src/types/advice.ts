import { WeatherData } from './weather';

export type ClothingAdviceInput = {
  cityName: string;
  weather: WeatherData;
};

export type ClothingAdvice = {
  title: string;
  text: string;
  source: 'rules' | 'ai';
  isAiPending?: boolean;
};
