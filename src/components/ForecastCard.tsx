import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { ForecastDay } from '../types/weather';
import { formatForecastDate, formatTemperature } from '../utils/formatters';

type ForecastCardProps = {
  forecastDay: ForecastDay;
};

export function ForecastCard({ forecastDay }: ForecastCardProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <LinearGradient
      colors={colors.cardGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.headerRow}>
        <View style={styles.dateBlock}>
          <Text style={styles.date}>{formatForecastDate(forecastDay.date)}</Text>
          <Text style={styles.caption}>Прогноза за деня</Text>
        </View>
        <View style={styles.conditionBadge}>
          <Text style={styles.condition}>{forecastDay.conditionLabel}</Text>
        </View>
      </View>

      <View style={styles.temperaturesRow}>
        <View style={styles.temperatureChip}>
          <Text style={styles.temperatureLabel}>Макс</Text>
          <Text style={styles.maxTemperature}>{formatTemperature(forecastDay.maxTemperature)}</Text>
        </View>
        <View style={styles.temperatureChip}>
          <Text style={styles.temperatureLabel}>Мин</Text>
          <Text style={styles.minTemperature}>{formatTemperature(forecastDay.minTemperature)}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    card: {
      borderRadius: 24,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 10,
      },
      shadowOpacity: 0.12,
      shadowRadius: 18,
      elevation: 6,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 12,
    },
    dateBlock: {
      flex: 1,
    },
    date: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      textTransform: 'capitalize',
    },
    caption: {
      marginTop: 6,
      fontSize: 13,
      color: colors.mutedText,
    },
    conditionBadge: {
      maxWidth: '42%',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.chip,
    },
    condition: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.chipText,
      textAlign: 'center',
    },
    temperaturesRow: {
      flexDirection: 'row',
      marginTop: 18,
      gap: 12,
    },
    temperatureChip: {
      flex: 1,
      borderRadius: 18,
      padding: 14,
      backgroundColor: colors.chip,
    },
    temperatureLabel: {
      fontSize: 13,
      color: colors.mutedText,
    },
    maxTemperature: {
      marginTop: 8,
      fontSize: 19,
      fontWeight: '700',
      color: colors.chipText,
    },
    minTemperature: {
      marginTop: 8,
      fontSize: 19,
      fontWeight: '700',
      color: colors.chipText,
    },
  });
}
