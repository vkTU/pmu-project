import AsyncStorage from '@react-native-async-storage/async-storage';

const DAILY_NOTIFICATION_ENABLED_KEY = 'weather-coursework:daily-notification-enabled';
const DAILY_NOTIFICATION_ID_KEY = 'weather-coursework:daily-notification-id';
const DAILY_NOTIFICATION_TIME_KEY = 'weather-coursework:daily-notification-time';
const LAST_KNOWN_NOTIFICATION_SUMMARY_KEY = 'weather-coursework:last-known-notification-summary';
export const DEFAULT_DAILY_NOTIFICATION_TIME = '09:00';

export type LastKnownNotificationSummary = {
  locationId: string;
  locationName: string;
  body: string;
  updatedAt: string;
};

export async function getDailyNotificationEnabled(): Promise<boolean> {
  return (await AsyncStorage.getItem(DAILY_NOTIFICATION_ENABLED_KEY)) === 'true';
}

export async function saveDailyNotificationEnabled(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(DAILY_NOTIFICATION_ENABLED_KEY, enabled ? 'true' : 'false');
}

export async function getDailyNotificationId(): Promise<string | null> {
  return AsyncStorage.getItem(DAILY_NOTIFICATION_ID_KEY);
}

export async function saveDailyNotificationId(identifier: string | null): Promise<void> {
  if (!identifier) {
    await AsyncStorage.removeItem(DAILY_NOTIFICATION_ID_KEY);
    return;
  }

  await AsyncStorage.setItem(DAILY_NOTIFICATION_ID_KEY, identifier);
}

export async function getDailyNotificationTime(): Promise<string> {
  return (await AsyncStorage.getItem(DAILY_NOTIFICATION_TIME_KEY)) ?? DEFAULT_DAILY_NOTIFICATION_TIME;
}

export async function saveDailyNotificationTime(time: string): Promise<void> {
  await AsyncStorage.setItem(DAILY_NOTIFICATION_TIME_KEY, time);
}

export async function getLastKnownNotificationSummary(): Promise<LastKnownNotificationSummary | null> {
  const rawValue = await AsyncStorage.getItem(LAST_KNOWN_NOTIFICATION_SUMMARY_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as LastKnownNotificationSummary;
  } catch {
    await AsyncStorage.removeItem(LAST_KNOWN_NOTIFICATION_SUMMARY_KEY);
    return null;
  }
}

export async function saveLastKnownNotificationSummary(
  summary: LastKnownNotificationSummary,
): Promise<void> {
  await AsyncStorage.setItem(LAST_KNOWN_NOTIFICATION_SUMMARY_KEY, JSON.stringify(summary));
}
