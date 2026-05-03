import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { ScreenBackground } from './ScreenBackground';

type ErrorViewProps = {
  message: string;
  onRetry?: () => void;
};

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <ScreenBackground>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Неуспешно зареждане</Text>
          <Text style={styles.message}>{message}</Text>
          {onRetry ? (
            <Pressable onPress={onRetry} style={styles.button}>
              <Text style={styles.buttonText}>Опитай отново</Text>
            </Pressable>
          ) : null}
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
      maxWidth: 360,
      alignItems: 'center',
      borderRadius: 28,
      paddingVertical: 30,
      paddingHorizontal: 24,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 16,
      },
      shadowOpacity: 0.18,
      shadowRadius: 22,
      elevation: 8,
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.text,
      textAlign: 'center',
    },
    message: {
      marginTop: 12,
      fontSize: 16,
      lineHeight: 24,
      color: colors.mutedText,
      textAlign: 'center',
    },
    button: {
      marginTop: 24,
      paddingHorizontal: 20,
      paddingVertical: 13,
      borderRadius: 999,
      backgroundColor: colors.primary,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.24,
      shadowRadius: 14,
      elevation: 5,
    },
    buttonText: {
      color: colors.primaryText,
      fontSize: 16,
      fontWeight: '700',
    },
  });
}
