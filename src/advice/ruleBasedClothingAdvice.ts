import { ClothingAdvice, ClothingAdviceInput } from '../types/advice';

function isRainyCode(weatherCode: number): boolean {
  return (
    (weatherCode >= 51 && weatherCode <= 67) ||
    (weatherCode >= 80 && weatherCode <= 82) ||
    weatherCode >= 95
  );
}

function isSnowCode(weatherCode: number): boolean {
  return weatherCode >= 71 && weatherCode <= 86;
}

export function generateRuleBasedClothingAdvice({
  cityName,
  weather,
}: ClothingAdviceInput): ClothingAdvice {
  const parts: string[] = [];
  const temperature = weather.currentTemperature;
  const rainProbability = weather.forecast[0]?.precipitationProbability;

  if (temperature <= 3 || isSnowCode(weather.weatherCode)) {
    parts.push('Облечете топло яке, шал и удобни затворени обувки.');
  } else if (temperature <= 12) {
    parts.push('Подходящи са яке или по-плътна връхна дреха.');
  } else if (temperature <= 20) {
    parts.push('Лека връхна дреха или суитшърт ще бъдат достатъчни.');
  } else if (temperature >= 29) {
    parts.push('Изберете леки дрехи, шапка и носете вода.');
  } else {
    parts.push('Времето е удобно за леки ежедневни дрехи.');
  }

  if (isRainyCode(weather.weatherCode) || (rainProbability ?? 0) >= 45) {
    parts.push('Вземете чадър или непромокаемо яке.');
  }

  if (weather.windSpeed >= 28) {
    parts.push('Очаква се по-силен вятър, затова изберете ветроустойчива връхна дреха.');
  }

  if (temperature >= 24 && weather.weatherCode <= 2) {
    parts.push('Слънчеви очила и хидратация ще са полезни.');
  }

  if (weather.relativeHumidity >= 80 && temperature >= 20) {
    parts.push('Високата влажност може да направи усещането по-тежко.');
  }

  return {
    title: `Съвет за ${cityName}`,
    text: parts.join(' '),
    source: 'rules',
  };
}
