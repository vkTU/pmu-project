import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type LocationSearchBarProps = {
  query: string;
  onChangeQuery: (query: string) => void;
  onSearchOnline: () => void;
  onClear: () => void;
  isSearchingOnline: boolean;
};

export function LocationSearchBar({
  query,
  onChangeQuery,
  onSearchOnline,
  onClear,
  isSearchingOnline,
}: LocationSearchBarProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const canSearchOnline = query.trim().length >= 2 && !isSearchingOnline;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Търсене на локация</Text>
      <TextInput
        value={query}
        onChangeText={onChangeQuery}
        placeholder="Напр. София, Варна, London"
        placeholderTextColor={colors.mutedText}
        style={styles.input}
      />
      <View style={styles.buttonsRow}>
        <Pressable
          disabled={!canSearchOnline}
          onPress={onSearchOnline}
          style={({ pressed }) => [
            styles.onlineButton,
            !canSearchOnline && styles.disabledButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.onlineButtonText}>
            {isSearchingOnline ? 'Търсене...' : 'Търси онлайн'}
          </Text>
        </Pressable>
        <Pressable onPress={onClear} style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}>
          <Text style={styles.clearButtonText}>Изчисти</Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    card: {
      borderRadius: 26,
      padding: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.14,
      shadowRadius: 18,
      elevation: 5,
      gap: 12,
    },
    label: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    input: {
      borderRadius: 18,
      paddingHorizontal: 16,
      paddingVertical: 13,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.text,
      fontSize: 16,
    },
    buttonsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    onlineButton: {
      flex: 1,
      alignItems: 'center',
      borderRadius: 999,
      paddingVertical: 13,
      backgroundColor: colors.primary,
    },
    onlineButtonText: {
      color: colors.primaryText,
      fontSize: 15,
      fontWeight: '700',
    },
    clearButton: {
      alignItems: 'center',
      borderRadius: 999,
      paddingHorizontal: 18,
      paddingVertical: 13,
      backgroundColor: colors.chip,
    },
    clearButtonText: {
      color: colors.chipText,
      fontSize: 15,
      fontWeight: '700',
    },
    disabledButton: {
      opacity: 0.55,
    },
    pressed: {
      opacity: 0.86,
    },
  });
}
