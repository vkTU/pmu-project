import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { CityListItem } from '../components/CityListItem';
import { ErrorView } from '../components/ErrorView';
import { FadeInView } from '../components/FadeInView';
import { FeedbackToast } from '../components/FeedbackToast';
import { AppBottomNav } from '../components/AppBottomNav';
import { LoadingView } from '../components/LoadingView';
import { ScreenBackground } from '../components/ScreenBackground';
import { WeatherAdviceCard } from '../components/WeatherAdviceCard';
import { WeatherCard } from '../components/WeatherCard';
import { SOFIA_CITY } from '../data/cities';
import { useClothingAdvice } from '../hooks/useClothingAdvice';
import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { useFavorites } from '../hooks/useFavorites';
import { useWeather } from '../hooks/useWeather';
import { HomeScreenProps } from '../navigation/types';
import { saveLastKnownNotificationSummary } from '../storage/notificationStorage';
import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { AppLocation } from '../types/location';
import { buildNotificationSummary } from '../utils/notificationSummary';

export function HomeScreen({ navigation }: HomeScreenProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const {
    favorites,
    defaultLocation,
    isLoadingFavorites,
    favoritesError,
    isFavorite,
    setDefaultLocation,
    loadFavorites,
  } = useFavorites();
  const {
    isLoadingCurrentLocation,
    currentLocationMessage,
    getCurrentLocation,
  } = useCurrentLocation();
  const [activeLocation, setActiveLocation] = useState<AppLocation>(SOFIA_CITY);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const [isButtonRefreshing, setIsButtonRefreshing] = useState(false);
  const { weather, isLoading, error, refresh } = useWeather(activeLocation);
  const advice = useClothingAdvice(weather);
  const baseLocation = defaultLocation ?? SOFIA_CITY;
  const isCurrentLocationActive = activeLocation.source === 'current';
  const isActiveDefault = defaultLocation?.id === activeLocation.id;

  const showFeedback = (message: string) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), 2200);
  };

  useEffect(() => {
    if (!isLoadingFavorites && !isCurrentLocationActive) {
      setActiveLocation(baseLocation);
    }
  }, [baseLocation, isCurrentLocationActive, isLoadingFavorites]);

  useFocusEffect(
    useCallback(() => {
      void loadFavorites();
    }, [loadFavorites]),
  );

  useEffect(() => {
    if (!weather) {
      return;
    }

    void saveLastKnownNotificationSummary({
      locationId: activeLocation.id,
      locationName: activeLocation.name,
      body: buildNotificationSummary(activeLocation, weather, advice),
      updatedAt: new Date().toISOString(),
    });
  }, [activeLocation, advice, weather]);

  const loadCurrentLocation = async () => {
    const result = await getCurrentLocation();
    setActiveLocation(result.location);
  };

  const showBaseLocation = () => {
    setActiveLocation(baseLocation);
  };

  const refreshActiveLocation = async () => {
    if (isCurrentLocationActive) {
      await loadCurrentLocation();
      return;
    }

    await refresh();
  };

  const handleButtonRefresh = async () => {
    setIsButtonRefreshing(true);
    try {
      await refreshActiveLocation();
    } finally {
      setIsButtonRefreshing(false);
    }
  };

  const handlePullRefresh = async () => {
    setIsPullRefreshing(true);
    try {
      await refreshActiveLocation();
    } finally {
      setIsPullRefreshing(false);
    }
  };

  const handleSetActiveAsDefault = async () => {
    await setDefaultLocation(activeLocation);
    showFeedback('Основната локация е обновена.');
  };

  if (isLoading && !weather) {
    return <LoadingView />;
  }

  if (error && !weather) {
    return <ErrorView message={error} onRetry={() => void refresh()} />;
  }

  return (
    <ScreenBackground>
      <FeedbackToast message={feedbackMessage} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isPullRefreshing}
            onRefresh={() => void handlePullRefresh()}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.cardStrong}
          />
        }
        style={styles.screen}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Днешна прогноза</Text>
          <Text style={styles.title}>Прогноза за времето</Text>
          <Text style={styles.subtitle}>
            Началният екран показва основната локация, любими места и бърз достъп до текущото
            местоположение.
          </Text>
        </View>

        <View style={styles.activeLocationCard}>
          <View style={styles.activeLocationHeader}>
            <View>
              <Text style={styles.activeLocationLabel}>Активна локация</Text>
              <Text style={styles.activeLocationName}>{activeLocation.name}</Text>
            </View>
            <View style={[styles.locationBadge, isActiveDefault && styles.locationBadgeStrong]}>
              <Text style={styles.locationBadgeText}>
                {isActiveDefault
                  ? 'Основна'
                  : isCurrentLocationActive
                    ? 'Текуща'
                    : activeLocation.id === SOFIA_CITY.id
                      ? 'София'
                      : 'Избрана'}
              </Text>
            </View>
          </View>
          {isCurrentLocationActive ? (
            <Text style={styles.activeLocationSubtitle}>
              Показва се времето за текущото местоположение.
            </Text>
          ) : null}
          {isCurrentLocationActive ? (
            <View style={styles.currentLocationActions}>
              <Pressable onPress={showBaseLocation} style={styles.smallActionButton}>
                <Text style={styles.smallActionText}>Покажи основната локация</Text>
              </Pressable>
              <Pressable
                disabled={isActiveDefault}
                onPress={() => void handleSetActiveAsDefault()}
                style={[styles.smallActionButton, isActiveDefault && styles.smallActionButtonActive]}
              >
                <Text style={[styles.smallActionText, isActiveDefault && styles.smallActionTextActive]}>
                  {isActiveDefault ? 'Основна' : 'Задай като основна'}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {weather ? (
          <FadeInView>
            <WeatherCard weather={weather} />
          </FadeInView>
        ) : null}
        {advice ? (
          <FadeInView delay={80}>
            <WeatherAdviceCard advice={advice} />
          </FadeInView>
        ) : null}

        {error || currentLocationMessage || favoritesError ? (
          <View style={styles.inlineMessageCard}>
            {error ? <Text style={styles.inlineError}>{error}</Text> : null}
            {currentLocationMessage ? (
              <Text style={styles.inlineText}>{currentLocationMessage}</Text>
            ) : null}
            {favoritesError ? <Text style={styles.inlineText}>{favoritesError}</Text> : null}
          </View>
        ) : null}

        <View style={styles.actionGrid}>
          <Pressable
            onPress={() => {
              void handleButtonRefresh();
            }}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressedButton]}
          >
            <Text style={styles.primaryButtonText}>
              {isButtonRefreshing
                ? 'Обновяване...'
                : isCurrentLocationActive
                  ? 'Обнови текущото местоположение'
                  : 'Обнови прогнозата'}
            </Text>
          </Pressable>

          {!isCurrentLocationActive ? (
            <Pressable
              onPress={() => void loadCurrentLocation()}
              style={({ pressed }) => [
                styles.primaryButton,
                styles.locationButton,
                pressed && styles.pressedButton,
              ]}
            >
              <Text style={styles.locationButtonText}>
                {isLoadingCurrentLocation ? 'Определяне...' : 'Моето местоположение'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.quickActionsCard}>
          <Text style={styles.quickActionsTitle}>Бърз достъп</Text>
          <View style={styles.secondaryButtons}>
            <Pressable onPress={() => navigation.navigate('Cities')} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonLabel}>Градове и търсене</Text>
              <Text style={styles.secondaryButtonText}>Избери град или намери нова локация</Text>
            </Pressable>

            <Pressable onPress={() => navigation.navigate('About')} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonLabel}>За приложението</Text>
              <Text style={styles.secondaryButtonText}>Информация за проекта</Text>
            </Pressable>
          </View>
        </View>

        {favorites.length > 0 ? (
          <View style={styles.favoritesSection}>
            <Text style={styles.sectionTitle}>Любими локации</Text>
            <View style={styles.favoritesList}>
              {favorites.map((favorite) => (
                <CityListItem
                  key={favorite.id}
                  location={favorite}
                  isFavorite={isFavorite(favorite)}
                  isDefault={defaultLocation?.id === favorite.id}
                  onPress={() => navigation.navigate('CityDetails', { location: favorite })}
                />
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.emptyFavoritesCard}>
            <Text style={styles.sectionTitle}>Любими локации</Text>
            <Text style={styles.emptyText}>
              Все още няма запазени места. Отворете детайли за град и го добавете в любими.
            </Text>
          </View>
        )}
      </ScrollView>
      <AppBottomNav activeSection="Home" navigation={navigation} />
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
      gap: 20,
    },
    header: {
      gap: 10,
    },
    eyebrow: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.mutedTextOnHero,
    },
    title: {
      fontSize: 34,
      fontWeight: '800',
      color: colors.textOnHero,
    },
    subtitle: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.mutedTextOnHero,
      maxWidth: 340,
    },
    inlineMessageCard: {
      borderRadius: 20,
      padding: 16,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    inlineError: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.danger,
    },
    inlineText: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.mutedText,
    },
    actionGrid: {
      gap: 12,
    },
    activeLocationCard: {
      borderRadius: 24,
      padding: 16,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    activeLocationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    activeLocationLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.mutedText,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    activeLocationName: {
      marginTop: 4,
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    activeLocationSubtitle: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.mutedText,
    },
    locationBadge: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 7,
      backgroundColor: colors.chip,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 34,
    },
    locationBadgeStrong: {
      borderColor: colors.primary,
    },
    locationBadgeText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.chipText,
    },
    currentLocationActions: {
      gap: 10,
    },
    smallActionButton: {
      alignItems: 'center',
      borderRadius: 999,
      paddingVertical: 12,
      paddingHorizontal: 14,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
    },
    smallActionButtonActive: {
      backgroundColor: colors.chip,
      borderColor: colors.primary,
    },
    smallActionText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    smallActionTextActive: {
      color: colors.chipText,
    },
    primaryButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      borderRadius: 999,
      backgroundColor: colors.primary,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 12,
      },
      shadowOpacity: 0.28,
      shadowRadius: 18,
      elevation: 7,
    },
    locationButton: {
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressedButton: {
      opacity: 0.9,
      transform: [{ scale: 0.99 }],
    },
    primaryButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.primaryText,
    },
    locationButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    quickActionsCard: {
      borderRadius: 28,
      padding: 20,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 14,
      },
      shadowOpacity: 0.14,
      shadowRadius: 22,
      elevation: 6,
      gap: 14,
    },
    quickActionsTitle: {
      fontSize: 19,
      fontWeight: '700',
      color: colors.text,
    },
    secondaryButtons: {
      gap: 12,
    },
    secondaryButton: {
      borderRadius: 22,
      paddingVertical: 16,
      paddingHorizontal: 18,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
    },
    secondaryButtonLabel: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    secondaryButtonText: {
      marginTop: 4,
      fontSize: 14,
      color: colors.mutedText,
    },
    favoritesSection: {
      gap: 12,
    },
    favoritesList: {
      gap: 12,
    },
    sectionTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
    },
    emptyFavoritesCard: {
      borderRadius: 26,
      padding: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    emptyText: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.mutedText,
    },
  });
}
