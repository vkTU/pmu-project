import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RootStackParamList } from '../navigation/types';
import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';

export type BottomNavSection = 'Home' | 'Cities' | 'Favorites' | 'Settings';

type AppBottomNavProps = {
  activeSection: BottomNavSection;
  navigation: Pick<NativeStackNavigationProp<RootStackParamList, 'Home'>, 'dispatch'>;
};

const NAV_ITEMS: Array<{ route: BottomNavSection; label: string }> = [
  { route: 'Home', label: 'Начало' },
  { route: 'Cities', label: 'Търсене' },
  { route: 'Favorites', label: 'Любими' },
  { route: 'Settings', label: 'Настр.' },
];

export function AppBottomNav({ activeSection, navigation }: AppBottomNavProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = createStyles(colors, insets.bottom);

  const openSection = (route: BottomNavSection) => {
    if (route === activeSection) {
      return;
    }

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: route }],
      }),
    );
  };

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <View style={styles.bar}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.route === activeSection;

          return (
            <Pressable
              key={item.route}
              onPress={() => openSection(item.route)}
              style={({ pressed }) => [
                styles.button,
                isActive && styles.activeButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.buttonText, isActive && styles.activeButtonText]}>
                {item.label}
              </Text>
              {isActive ? <View style={styles.activeDot} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(colors: AppThemeColors, safeBottom: number) {
  return StyleSheet.create({
    wrapper: {
      position: 'absolute',
      left: 18,
      right: 18,
      bottom: Math.max(safeBottom, 10) + 8,
      zIndex: 20,
      alignItems: 'center',
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 999,
      padding: 6,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 18,
      elevation: 8,
      gap: 4,
    },
    button: {
      minWidth: 68,
      alignItems: 'center',
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 9,
      backgroundColor: 'transparent',
      gap: 4,
    },
    activeButton: {
      backgroundColor: colors.chip,
    },
    pressed: {
      opacity: 0.82,
      transform: [{ scale: 0.98 }],
    },
    buttonText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.mutedText,
    },
    activeButtonText: {
      color: colors.chipText,
    },
    activeDot: {
      width: 18,
      height: 3,
      borderRadius: 999,
      backgroundColor: colors.chipText,
      opacity: 0.65,
    },
  });
}
