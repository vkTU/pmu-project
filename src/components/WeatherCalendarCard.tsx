import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { ForecastDay } from '../types/weather';
import { HourlyTemperaturePoint } from '../types/weather';
import { formatForecastDate, formatTemperature } from '../utils/formatters';
import { getWeatherIcon } from '../utils/weatherCode';
import { HourlyTemperatureChart } from './HourlyTemperatureChart';

type WeatherCalendarCardProps = {
  days: ForecastDay[];
  hourlyTemperature: HourlyTemperaturePoint[];
};

function formatDayNumber(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('bg-BG', { day: 'numeric' });
}

function formatWeekday(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('bg-BG', { weekday: 'short' });
}

function formatRainProbability(day: ForecastDay): string {
  return typeof day.precipitationProbability === 'number'
    ? `${Math.round(day.precipitationProbability)}% дъжд`
    : 'дъжд -';
}

function getHourlyPointsForDay(
  points: HourlyTemperaturePoint[],
  date: string,
): HourlyTemperaturePoint[] {
  return points.filter((point) => {
    const pointDate = point.time.includes('T')
      ? point.time.slice(0, 10)
      : new Date(point.time).toISOString().slice(0, 10);
    return pointDate === date;
  });
}

export function WeatherCalendarCard({ days, hourlyTemperature }: WeatherCalendarCardProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [selectedDay, setSelectedDay] = useState<ForecastDay | null>(null);
  const selectedDayHourlyPoints = selectedDay
    ? getHourlyPointsForDay(hourlyTemperature, selectedDay.date)
    : [];

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>16-дневна календарна прогноза</Text>
        <Text style={styles.subtitle}>
          Компактен изглед по дни според наличните данни от Open-Meteo.
        </Text>
      </View>

      <View style={styles.grid}>
        {days.map((day) => (
          <Pressable
            key={day.date}
            onPress={() => setSelectedDay(day)}
            style={({ pressed }) => [styles.dayCell, pressed && styles.pressedCell]}
          >
            <View style={styles.dayTopRow}>
              <Text style={styles.weekday}>{formatWeekday(day.date)}</Text>
              <Text style={styles.icon}>{getWeatherIcon(day.weatherCode)}</Text>
            </View>
            <Text style={styles.dayNumber}>{formatDayNumber(day.date)}</Text>
            <Text style={styles.rain}>{formatRainProbability(day)}</Text>
            <Text style={styles.temps}>
              {formatTemperature(day.minTemperature)} / {formatTemperature(day.maxTemperature)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Modal
        animationType="fade"
        transparent
        visible={!!selectedDay}
        onRequestClose={() => setSelectedDay(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {selectedDay ? (
              <>
                <Text style={styles.modalIcon}>{getWeatherIcon(selectedDay.weatherCode)}</Text>
                <Text style={styles.modalTitle}>{formatForecastDate(selectedDay.date)}</Text>
                <Text style={styles.modalCondition}>{selectedDay.conditionLabel}</Text>
                <View style={styles.modalDetails}>
                  <Text style={styles.modalDetailText}>
                    Максимална: {formatTemperature(selectedDay.maxTemperature)}
                  </Text>
                  <Text style={styles.modalDetailText}>
                    Минимална: {formatTemperature(selectedDay.minTemperature)}
                  </Text>
                  <Text style={styles.modalDetailText}>
                    Валежи: {formatRainProbability(selectedDay)}
                  </Text>
                </View>
                <View style={styles.modalChartWrapper}>
                  <HourlyTemperatureChart
                    points={selectedDayHourlyPoints}
                    title="Температура по часове"
                    emptyMessage="Няма почасови данни за този ден."
                  />
                </View>
                <Pressable
                  onPress={() => setSelectedDay(null)}
                  style={({ pressed }) => [styles.closeButton, pressed && styles.pressedCell]}
                >
                  <Text style={styles.closeButtonText}>Затвори</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    card: {
      borderRadius: 28,
      padding: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.12,
      shadowRadius: 18,
      elevation: 5,
      gap: 16,
    },
    header: {
      gap: 6,
    },
    title: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    subtitle: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.mutedText,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    dayCell: {
      width: '30.6%',
      minWidth: 92,
      borderRadius: 20,
      padding: 12,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 4,
    },
    pressedCell: {
      opacity: 0.84,
      transform: [{ scale: 0.98 }],
    },
    dayTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 6,
    },
    weekday: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.mutedText,
      textTransform: 'capitalize',
    },
    icon: {
      fontSize: 18,
    },
    dayNumber: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
    },
    rain: {
      fontSize: 12,
      color: colors.mutedText,
    },
    temps: {
      marginTop: 2,
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
    },
    modalBackdrop: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      backgroundColor: 'rgba(0, 0, 0, 0.36)',
    },
    modalCard: {
      width: '100%',
      maxWidth: 390,
      alignItems: 'center',
      borderRadius: 30,
      padding: 24,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: 0.22,
      shadowRadius: 24,
      elevation: 10,
      gap: 12,
    },
    modalChartWrapper: {
      width: '100%',
    },
    modalIcon: {
      fontSize: 42,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
      textTransform: 'capitalize',
    },
    modalCondition: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.chipText,
      textAlign: 'center',
    },
    modalDetails: {
      width: '100%',
      borderRadius: 20,
      padding: 16,
      backgroundColor: colors.card,
      gap: 8,
    },
    modalDetailText: {
      fontSize: 16,
      color: colors.text,
    },
    closeButton: {
      marginTop: 4,
      borderRadius: 999,
      paddingHorizontal: 22,
      paddingVertical: 13,
      backgroundColor: colors.primary,
    },
    closeButtonText: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.primaryText,
    },
  });
}
