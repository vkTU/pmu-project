import { GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { AppLocation } from '../types/location';
import { formatLocationSubtitle } from '../utils/settlementSearch';

type CityListItemProps = {
  location: AppLocation;
  onPress: () => void;
  isDefault?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onSetDefault?: () => void;
};

export function CityListItem({
  location,
  onPress,
  isDefault,
  isFavorite,
  onToggleFavorite,
  onSetDefault,
}: CityListItemProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const badgeLabel = isDefault ? 'Основна' : isFavorite ? 'В любими' : 'Виж';
  const handleActionPress = (event: GestureResponderEvent, action?: () => void) => {
    event.stopPropagation();
    action?.();
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        isDefault && styles.defaultCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.leadingContent}>
        <View style={styles.cityBadge}>
          <Text style={styles.cityBadgeText}>{location.name.slice(0, 1)}</Text>
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.cityName}>{location.name}</Text>
          <Text style={styles.subtitle}>
            {formatLocationSubtitle(location) || 'Докоснете за подробна прогноза'}
          </Text>
        </View>
      </View>
      <View style={styles.trailingBadge}>
        <Text style={styles.trailingText}>{badgeLabel}</Text>
      </View>
      {(onToggleFavorite || onSetDefault) ? (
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
      ) : null}
    </Pressable>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    card: {
      padding: 18,
      borderRadius: 24,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 12,
      },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 5,
      gap: 12,
    },
    defaultCard: {
      borderColor: colors.primary,
      backgroundColor: colors.cardStrong,
    },
    pressed: {
      opacity: 0.9,
      transform: [{ scale: 0.99 }],
    },
    leadingContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      gap: 14,
    },
    cityBadge: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.chip,
    },
    cityBadgeText: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.chipText,
    },
    textBlock: {
      flex: 1,
    },
    cityName: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      paddingRight: 90,
    },
    subtitle: {
      marginTop: 4,
      fontSize: 14,
      color: colors.mutedText,
    },
    trailingBadge: {
      position: 'absolute',
      top: 14,
      right: 14,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 999,
      backgroundColor: colors.chip,
    },
    trailingText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.chipText,
    },
    actionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingLeft: 66,
    },
    actionChip: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: colors.cardStrong,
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
