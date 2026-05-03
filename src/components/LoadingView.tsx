import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { ScreenBackground } from './ScreenBackground';

type LoadingViewProps = {
  message?: string;
};

export function LoadingView({
  message = 'Зареждане на метеорологични данни...',
}: LoadingViewProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <ScreenBackground>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Моля, изчакайте</Text>
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </ScreenBackground>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 340,
      alignItems: 'center',
      borderRadius: 28,
      paddingVertical: 28,
      paddingHorizontal: 22,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 16,
      },
      shadowOpacity: 0.16,
      shadowRadius: 20,
      elevation: 8,
    },
    title: {
      fontSize: 23,
      fontWeight: '700',
      color: colors.text,
    },
    loader: {
      marginTop: 22,
    },
    message: {
      marginTop: 16,
      fontSize: 16,
      lineHeight: 24,
      color: colors.mutedText,
      textAlign: 'center',
    },
  });
}
