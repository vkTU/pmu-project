import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { WeatherData } from '../types/weather';
import { formatHumidity, formatTemperature, formatWindSpeed } from '../utils/formatters';

type WeatherCardProps = {
  weather: WeatherData;
};

export function WeatherCard({ weather }: WeatherCardProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <LinearGradient
      colors={colors.heroGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={styles.eyebrow}>Текущо време</Text>
          <Text style={styles.cityName}>{weather.cityName}</Text>
        </View>
        <View style={styles.conditionBadge}>
          <Text style={styles.conditionBadgeText}>{weather.conditionLabel}</Text>
        </View>
      </View>

      <Text style={styles.temperature}>{formatTemperature(weather.currentTemperature)}</Text>
      <Text style={styles.temperatureCaption}>Актуални условия за момента</Text>

      <View style={styles.detailsRow}>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>Влажност</Text>
          <Text style={styles.detailValue}>{formatHumidity(weather.relativeHumidity)}</Text>
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>Вятър</Text>
          <Text style={styles.detailValue}>{formatWindSpeed(weather.windSpeed)}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    card: {
      borderRadius: 30,
      padding: 24,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 18,
      },
      shadowOpacity: 0.2,
      shadowRadius: 28,
      elevation: 10,
    },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 12,
    },
    eyebrow: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      color: colors.mutedTextOnHero,
    },
    cityName: {
      marginTop: 8,
      fontSize: 30,
      fontWeight: '700',
      color: colors.textOnHero,
    },
    temperature: {
      marginTop: 26,
      fontSize: 64,
      fontWeight: '200',
      color: colors.textOnHero,
      letterSpacing: -2,
    },
    temperatureCaption: {
      marginTop: 8,
      fontSize: 15,
      color: colors.mutedTextOnHero,
    },
    conditionBadge: {
      maxWidth: '48%',
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 999,
      backgroundColor: 'rgba(255, 255, 255, 0.16)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.24)',
    },
    conditionBadgeText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textOnHero,
      textAlign: 'center',
    },
    detailsRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 28,
    },
    detailBox: {
      flex: 1,
      borderRadius: 22,
      padding: 16,
      backgroundColor: 'rgba(255, 255, 255, 0.20)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.22)',
    },
    detailLabel: {
      fontSize: 14,
      color: colors.mutedTextOnHero,
    },
    detailValue: {
      marginTop: 6,
      fontSize: 19,
      fontWeight: '700',
      color: colors.textOnHero,
    },
  });
}
