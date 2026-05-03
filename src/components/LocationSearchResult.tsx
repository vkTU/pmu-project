import { GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';
import { AppLocation } from '../types/location';
import { formatLocationSubtitle } from '../utils/settlementSearch';

type LocationSearchResultProps = {
  location: AppLocation;
  onPress: () => void;
  isFavorite?: boolean;
  isDefault?: boolean;
  onToggleFavorite?: () => void;
  onSetDefault?: () => void;
};

const SOURCE_LABELS: Record<AppLocation['source'], string> = {
  local: 'Локално',
  online: 'Онлайн',
  current: 'Текущо',
  favorite: 'Любимо',
};

export function LocationSearchResult({
  location,
  onPress,
  isFavorite,
  isDefault,
  onToggleFavorite,
  onSetDefault,
}: LocationSearchResultProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const handleActionPress = (event: GestureResponderEvent, action?: () => void) => {
    event.stopPropagation();
    action?.();
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, isDefault && styles.defaultCard, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.textBlock}>
          <Text style={styles.name}>{location.name}</Text>
          <Text style={styles.subtitle}>{formatLocationSubtitle(location) || location.country}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{isDefault ? 'Основна' : SOURCE_LABELS[location.source]}</Text>
        </View>
      </View>
      <View style={styles.actionsRow}>
        {onToggleFavorite ? (
          <Pressable
            onPress={(event) => handleActionPress(event, onToggleFavorite)}
            style={[styles.actionChip, isFavorite && styles.actionChipActive]}
          >
            <Text style={[styles.actionText, isFavorite && styles.actionTextActive]}>
              {isFavorite ? 'В любими' : 'Любима'}
            </Text>
          </Pressable>
        ) : null}
        {onSetDefault ? (
          <Pressable
            onPress={(event) => handleActionPress(event, onSetDefault)}
            style={[styles.actionChip, isDefault && styles.actionChipActive]}
          >
            <Text style={[styles.actionText, isDefault && styles.actionTextActive]}>
              {isDefault ? 'Основна' : 'Задай основна'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    card: {
      borderRadius: 22,
      padding: 16,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    defaultCard: {
      borderColor: colors.primary,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    pressed: {
      opacity: 0.88,
    },
    textBlock: {
      flex: 1,
    },
    name: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    subtitle: {
      marginTop: 4,
      fontSize: 14,
      color: colors.mutedText,
    },
    badge: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: colors.chip,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.chipText,
    },
    actionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    actionChip: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionChipActive: {
      backgroundColor: colors.chip,
      borderColor: colors.primary,
    },
    actionText: {
      fontSize: 13,
      fontWeight: '800',
      color: colors.text,
    },
    actionTextActive: {
      color: colors.chipText,
    },
  });
}
