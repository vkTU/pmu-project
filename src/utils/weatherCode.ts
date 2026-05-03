const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'Ясно',
  1: 'Предимно ясно',
  2: 'Разкъсана облачност',
  3: 'Облачно',
  45: 'Мъгла',
  48: 'Скрежна мъгла',
  51: 'Слаб ръмеж',
  53: 'Умерен ръмеж',
  55: 'Силен ръмеж',
  56: 'Слаб леден ръмеж',
  57: 'Силен леден ръмеж',
  61: 'Слаб дъжд',
  63: 'Умерен дъжд',
  65: 'Силен дъжд',
  66: 'Слаб леден дъжд',
  67: 'Силен леден дъжд',
  71: 'Слаб снеговалеж',
  73: 'Умерен снеговалеж',
  75: 'Силен снеговалеж',
  77: 'Снежни зърна',
  80: 'Слаби превалявания',
  81: 'Умерени превалявания',
  82: 'Силни превалявания',
  85: 'Слаби снежни превалявания',
  86: 'Силни снежни превалявания',
  95: 'Гръмотевична буря',
  96: 'Буря с лека градушка',
  99: 'Буря със силна градушка',
};

export function getWeatherConditionLabel(weatherCode: number): string {
  return WEATHER_CODE_LABELS[weatherCode] ?? 'Неизвестно време';
}

export function getWeatherIcon(weatherCode: number): string {
  if (weatherCode === 0) {
    return '☀️';
  }

  if (weatherCode === 1 || weatherCode === 2) {
    return '🌤️';
  }

  if (weatherCode === 3) {
    return '☁️';
  }

  if (weatherCode === 45 || weatherCode === 48) {
    return '🌫️';
  }

  if ((weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) {
    return '🌧️';
  }

  if (weatherCode >= 71 && weatherCode <= 86) {
    return '❄️';
  }

  if (weatherCode >= 95) {
    return '⛈️';
  }

  return '🌡️';
}
