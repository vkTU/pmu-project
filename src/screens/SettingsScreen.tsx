import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { AppBottomNav } from '../components/AppBottomNav';
import { FeedbackToast } from '../components/FeedbackToast';
import { ScreenBackground } from '../components/ScreenBackground';
import {
  formatNotificationTime,
  useDailyWeatherNotification,
} from '../hooks/useDailyWeatherNotification';
import { SettingsScreenProps } from '../navigation/types';
import { ThemeMode } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';

const THEME_OPTIONS: Array<{ mode: ThemeMode; title: string; description: string }> = [
  {
    mode: 'light',
    title: 'Светла тема',
    description: 'Подходяща за дневна употреба и ярка среда.',
  },
  {
    mode: 'dark',
    title: 'Тъмна тема',
    description: 'По-мек изглед при ниска осветеност.',
  },
  {
    mode: 'auto',
    title: 'Автоматично според системата',
    description: 'Следва настройката на устройството.',
  },
];

function createTimeDate(time: string): Date {
  const date = new Date();
  const [hour, minute] = time.split(':').map(Number);
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { colors, mode, resolvedMode, setMode } = useAppTheme();
  const {
    enabled,
    notificationTime,
    isUpdating,
    statusMessage,
    setDailyNotificationEnabled,
    setDailyNotificationTime,
  } = useDailyWeatherNotification();
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pendingTimeDate, setPendingTimeDate] = useState<Date | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const styles = createStyles(colors);

  const showFeedback = (message: string) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), 2200);
  };

  const notificationTimeDate = createTimeDate(notificationTime);

  const applyNotificationTime = (date: Date) => {
    const nextTime = formatNotificationTime(date);
    void setDailyNotificationTime(nextTime);
    showFeedback('Часът за известие е променен.');
  };

  const openTimePicker = () => {
    setPendingTimeDate(notificationTimeDate);
    setShowTimePicker(true);
  };

  const handleTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (event.type === 'dismissed') {
      setShowTimePicker(false);
      return;
    }

    if (!selectedDate) {
      return;
    }

    if (Platform.OS === 'ios') {
      setPendingTimeDate(selectedDate);
      return;
    }

    setShowTimePicker(false);
    applyNotificationTime(selectedDate);
  };

  const confirmIosTime = () => {
    applyNotificationTime(pendingTimeDate ?? notificationTimeDate);
    setShowTimePicker(false);
  };

  const cancelIosTime = () => {
    setShowTimePicker(false);
    setPendingTimeDate(null);
  };

  return (
    <ScreenBackground>
      <FeedbackToast message={feedbackMessage} />
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>Настройки</Text>
          <Text style={styles.title}>Външен вид и функции</Text>
          <Text style={styles.subtitle}>
            Изберете тема, настройте AI съветите и включете ежедневно напомняне.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Тема на приложението</Text>
          {THEME_OPTIONS.map((option) => {
            const isSelected = option.mode === mode;

            return (
              <Pressable
                key={option.mode}
                onPress={() => void setMode(option.mode)}
                style={({ pressed }) => [
                  styles.option,
                  isSelected && styles.selectedOption,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.optionTextBlock}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
                <Text style={styles.checkMark}>{isSelected ? 'Избрана' : 'Избери'}</Text>
              </Pressable>
            );
          })}
          <Text style={styles.activeMode}>
            Активен изглед: {resolvedMode === 'dark' ? 'тъмен' : 'светъл'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>AI съвети</Text>
          <Text style={styles.description}>
            AI съветите се използват автоматично, когато услугата е достъпна. При проблем
            приложението показва стандартен съвет.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Ежедневно известие</Text>
          <Text style={styles.description}>
            Получавайте кратко сутрешно напомняне за прогнозата и съвета за облекло.
          </Text>
          <Text style={styles.fieldLabel}>Час за известие: {notificationTime}</Text>
          <View style={styles.timePickerRow}>
            <Pressable
              onPress={openTimePicker}
              style={({ pressed }) => [styles.timeButton, pressed && styles.pressed]}
            >
              <Text style={styles.timeButtonText}>Промени час</Text>
            </Pressable>
          </View>
          {showTimePicker ? (
            Platform.OS === 'ios' ? (
              <View style={styles.iosPickerCard}>
                <DateTimePicker
                  value={pendingTimeDate ?? notificationTimeDate}
                  mode="time"
                  is24Hour
                  display="spinner"
                  onChange={handleTimeChange}
                />
                <View style={styles.timePickerActions}>
                  <Pressable
                    onPress={cancelIosTime}
                    style={({ pressed }) => [styles.timeSecondaryButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.timeSecondaryButtonText}>Отказ</Text>
                  </Pressable>
                  <Pressable
                    onPress={confirmIosTime}
                    style={({ pressed }) => [styles.timeConfirmButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.timeConfirmButtonText}>Готово</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <DateTimePicker
                value={notificationTimeDate}
                mode="time"
                is24Hour
                display="default"
                onChange={handleTimeChange}
              />
            )
          ) : null}
          <Pressable
            onPress={() => void setDailyNotificationEnabled(!enabled)}
            style={({ pressed }) => [
              styles.notificationButton,
              enabled && styles.notificationButtonEnabled,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.notificationButtonText,
                enabled && styles.notificationButtonTextEnabled,
              ]}
            >
              {isUpdating
                ? 'Обновяване...'
                : enabled
                  ? 'Изключи ежедневното напомняне'
                  : 'Включи ежедневно напомняне'}
            </Text>
          </Pressable>
          {statusMessage ? <Text style={styles.statusText}>{statusMessage}</Text> : null}
        </View>
      </ScrollView>
      <AppBottomNav activeSection="Settings" navigation={navigation} />
    </ScreenBackground>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    content: {
      padding: 20,
      paddingTop: 96,
      paddingBottom: 128,
      gap: 18,
    },
    headerCard: {
      borderRadius: 28,
      padding: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.14,
      shadowRadius: 20,
      elevation: 6,
      gap: 8,
    },
    eyebrow: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.chipText,
    },
    title: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.text,
    },
    subtitle: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.mutedText,
    },
    card: {
      borderRadius: 28,
      padding: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    sectionTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    description: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.mutedText,
    },
    fieldLabel: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: 22,
      padding: 16,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    selectedOption: {
      borderColor: colors.primary,
    },
    pressed: {
      opacity: 0.88,
    },
    optionTextBlock: {
      flex: 1,
    },
    optionTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
    },
    optionDescription: {
      marginTop: 4,
      fontSize: 14,
      lineHeight: 20,
      color: colors.mutedText,
    },
    checkMark: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.chipText,
    },
    activeMode: {
      fontSize: 14,
      color: colors.mutedText,
    },
    notificationButton: {
      alignItems: 'center',
      borderRadius: 999,
      paddingVertical: 14,
      paddingHorizontal: 16,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
    },
    notificationButtonEnabled: {
      borderColor: colors.primary,
      backgroundColor: colors.primary,
    },
    notificationButtonText: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.text,
    },
    notificationButtonTextEnabled: {
      color: colors.primaryText,
    },
    timePickerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 10,
    },
    timeButton: {
      borderRadius: 999,
      paddingHorizontal: 14,
      paddingVertical: 10,
      backgroundColor: colors.chip,
    },
    timeButtonText: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.chipText,
    },
    iosPickerCard: {
      borderRadius: 22,
      padding: 12,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 10,
    },
    timePickerActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
    },
    timeSecondaryButton: {
      borderRadius: 999,
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    timeSecondaryButtonText: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
    },
    timeConfirmButton: {
      borderRadius: 999,
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: colors.primary,
    },
    timeConfirmButtonText: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.primaryText,
    },
    statusText: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.mutedText,
    },
  });
}
