import { useCallback, useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';

import { SOFIA_CITY } from '../data/cities';
import {
  DEFAULT_DAILY_NOTIFICATION_TIME,
  getDailyNotificationEnabled,
  getDailyNotificationId,
  getDailyNotificationTime,
  getLastKnownNotificationSummary,
  saveDailyNotificationEnabled,
  saveDailyNotificationId,
  saveDailyNotificationTime,
} from '../storage/notificationStorage';
import { useFavorites } from './useFavorites';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function parseNotificationTime(time: string): { hour: number; minute: number } | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);

  if (!match) {
    return null;
  }

  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
  };
}

export function useDailyWeatherNotification() {
  const { defaultLocation } = useFavorites();
  const [enabled, setEnabled] = useState(false);
  const [notificationTime, setNotificationTimeState] = useState(DEFAULT_DAILY_NOTIFICATION_TIME);
  const [isUpdating, setIsUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadPreference() {
      const [storedEnabled, storedTime] = await Promise.all([
        getDailyNotificationEnabled(),
        getDailyNotificationTime(),
      ]);

      setEnabled(storedEnabled);
      setNotificationTimeState(storedTime);
    }

    void loadPreference();
  }, []);

  const cancelStoredNotification = useCallback(async () => {
    const storedId = await getDailyNotificationId();

    if (storedId) {
      await Notifications.cancelScheduledNotificationAsync(storedId);
      await saveDailyNotificationId(null);
    }
  }, []);

  const scheduleReminder = useCallback(
    async (time: string): Promise<boolean> => {
      const parsedTime = parseNotificationTime(time);

      if (!parsedTime) {
        setStatusMessage('Изберете валиден час за известие.');
        return false;
      }

      const permission = await Notifications.requestPermissionsAsync();

      if (!permission.granted) {
        setStatusMessage('Няма разрешение за известия. Напомнянето не е включено.');
        return false;
      }

      await cancelStoredNotification();

      const location = defaultLocation ?? SOFIA_CITY;
      const lastKnownSummary = await getLastKnownNotificationSummary();
      const fallbackBody = `${location.name}: провери прогнозата и съвета за облекло за днес.`;
      const body =
        lastKnownSummary?.locationId === location.id
          ? lastKnownSummary.body
          : fallbackBody;

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Прогноза за времето',
          body,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: parsedTime.hour,
          minute: parsedTime.minute,
        },
      });

      await saveDailyNotificationId(identifier);
      setStatusMessage(`Ежедневното напомняне е включено за ${time}.`);
      return true;
    },
    [cancelStoredNotification, defaultLocation],
  );

  const setDailyNotificationEnabled = useCallback(
    async (nextEnabled: boolean) => {
      setIsUpdating(true);
      setStatusMessage(null);

      try {
        if (!nextEnabled) {
          await cancelStoredNotification();
          await saveDailyNotificationEnabled(false);
          setEnabled(false);
          setStatusMessage('Ежедневното напомняне е изключено.');
          return;
        }

        const scheduled = await scheduleReminder(notificationTime);

        await saveDailyNotificationEnabled(scheduled);
        setEnabled(scheduled);
      } catch {
        await saveDailyNotificationEnabled(false);
        setEnabled(false);
        setStatusMessage('Неуспешна настройка на известието.');
      } finally {
        setIsUpdating(false);
      }
    },
    [cancelStoredNotification, notificationTime, scheduleReminder],
  );

  const setDailyNotificationTime = useCallback(
    async (nextTime: string) => {
      setIsUpdating(true);
      setStatusMessage(null);

      try {
        if (!parseNotificationTime(nextTime)) {
          setStatusMessage('Изберете валиден час за известие.');
          return;
        }

        setNotificationTimeState(nextTime);
        await saveDailyNotificationTime(nextTime);

        if (enabled) {
          const scheduled = await scheduleReminder(nextTime);
          await saveDailyNotificationEnabled(scheduled);
          setEnabled(scheduled);
        } else {
          setStatusMessage(`Часът за известие е ${nextTime}.`);
        }
      } catch {
        setStatusMessage('Неуспешна промяна на часа за известие.');
      } finally {
        setIsUpdating(false);
      }
    },
    [enabled, scheduleReminder],
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    void scheduleReminder(notificationTime);
  }, [defaultLocation?.id, enabled, notificationTime, scheduleReminder]);

  return {
    enabled,
    notificationTime,
    isUpdating,
    statusMessage,
    setDailyNotificationEnabled,
    setDailyNotificationTime,
  };
}

export function formatNotificationTime(date: Date): string {
  const hour = date.getHours().toString().padStart(2, '0');
  const minute = date.getMinutes().toString().padStart(2, '0');
  return `${hour}:${minute}`;
}
