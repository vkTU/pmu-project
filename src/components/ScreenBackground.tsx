import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useAppTheme } from '../theme/useAppTheme';

type ScreenBackgroundProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function ScreenBackground({ children, style }: ScreenBackgroundProps) {
  const { colors } = useAppTheme();

  return (
    <LinearGradient
      colors={colors.backgroundGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.background, style]}
    >
      <View pointerEvents="none" style={[styles.topGlow, { backgroundColor: colors.glow }]} />
      <View pointerEvents="none" style={[styles.middleGlow, { backgroundColor: colors.glow }]} />
      <View pointerEvents="none" style={[styles.bottomGlow, { backgroundColor: colors.glow }]} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  topGlow: {
    position: 'absolute',
    top: -120,
    right: -40,
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  middleGlow: {
    position: 'absolute',
    top: 240,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  bottomGlow: {
    position: 'absolute',
    bottom: -90,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
});
