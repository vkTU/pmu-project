import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

import { AppBottomNav } from '../components/AppBottomNav';
import { CityListItem } from '../components/CityListItem';
import { FeedbackToast } from '../components/FeedbackToast';
import { ScreenBackground } from '../components/ScreenBackground';
import { useFavorites } from '../hooks/useFavorites';
import { FavoritesScreenProps } from '../navigation/types';
import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';

export function FavoritesScreen({ navigation }: FavoritesScreenProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const { favorites, defaultLocation, isFavorite, toggleFavorite, setDefaultLocation } =
    useFavorites();
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const showFeedback = (message: string) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), 2200);
  };

  return (
    <ScreenBackground>
      <FeedbackToast message={feedbackMessage} />
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <View style={styles.headerCard}>
          <Text style={styles.eyebrow}>Запазени места</Text>
          <Text style={styles.title}>Любими локации</Text>
          <Text style={styles.subtitle}>
            Тук се показват местата, които сте добавили от екрана с подробна прогноза.
          </Text>
        </View>

        {favorites.length > 0 ? (
          <View style={styles.list}>
            {favorites.map((favorite) => (
              <CityListItem
                key={favorite.id}
                location={favorite}
                isFavorite={isFavorite(favorite)}
                isDefault={defaultLocation?.id === favorite.id}
                onToggleFavorite={
                  favorite.source === 'current'
                    ? undefined
                    : () => {
                        void toggleFavorite(favorite);
                        showFeedback('Премахнато от любими.');
                      }
                }
                onSetDefault={() => {
                  void setDefaultLocation(favorite);
                  showFeedback('Основната локация е обновена.');
                }}
                onPress={() => navigation.navigate('CityDetails', { location: favorite })}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Няма добавени любими локации</Text>
            <Text style={styles.emptyText}>
              Отворете прогноза за град и използвайте бутона „Добави в любими“.
            </Text>
          </View>
        )}
      </ScrollView>
      <AppBottomNav activeSection="Favorites" navigation={navigation} />
    </ScreenBackground>
  );
}

function createStyles(colors: AppThemeColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    content: {
      padding: 20,
      paddingTop: 96,
      paddingBottom: 128,
      gap: 18,
    },
    headerCard: {
      borderRadius: 28,
      padding: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.14,
      shadowRadius: 20,
      elevation: 6,
      gap: 8,
    },
    eyebrow: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.chipText,
    },
    title: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.text,
    },
    subtitle: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.mutedText,
    },
    list: {
      gap: 12,
    },
    feedbackCard: {
      borderRadius: 18,
      padding: 14,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    feedbackText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    emptyCard: {
      borderRadius: 26,
      padding: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },
    emptyText: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.mutedText,
    },
  });
}
