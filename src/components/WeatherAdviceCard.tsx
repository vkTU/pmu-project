import { StyleSheet, Text, View } from 'react-native';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { ClothingAdvice } from '../types/advice';

type WeatherAdviceCardProps = {
  advice: ClothingAdvice;
};

export function WeatherAdviceCard({ advice }: WeatherAdviceCardProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Съвет за облекло</Text>
        {advice.source === 'ai' ? <Text style={styles.sourceBadge}>AI съвет</Text> : null}
      </View>
      <Text style={styles.adviceText}>{advice.text}</Text>
      {advice.isAiPending ? (
        <Text style={styles.pendingText}>Обновяване на AI съвет...</Text>
      ) : null}
    </View>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    card: {
      borderRadius: 28,
      padding: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.12,
      shadowRadius: 18,
      elevation: 5,
      gap: 12,
      minHeight: 148,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    title: {
      flex: 1,
      fontSize: 21,
      fontWeight: '800',
      color: colors.text,
    },
    sourceBadge: {
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 7,
      backgroundColor: colors.chip,
      color: colors.chipText,
      fontSize: 12,
      fontWeight: '700',
    },
    adviceText: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.mutedText,
    },
    pendingText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.chipText,
    },
  });
}
