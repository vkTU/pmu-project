import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';

type FeedbackToastProps = {
  message: string | null;
};

export function FeedbackToast({ message }: FeedbackToastProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors, insets.top);

  if (!message) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={styles.toast}>
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

function createStyles(colors: AppThemeColors, topInset: number) {
  return StyleSheet.create({
    wrapper: {
      position: 'absolute',
      top: topInset + 58,
      left: 18,
      right: 18,
      zIndex: 50,
      alignItems: 'center',
    },
    toast: {
      maxWidth: 360,
      borderRadius: 999,
      paddingHorizontal: 18,
      paddingVertical: 12,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.18,
      shadowRadius: 18,
      elevation: 9,
    },
    text: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
    },
  });
}
