import { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppBottomNav } from '../components/AppBottomNav';
import { ErrorView } from '../components/ErrorView';
import { FadeInView } from '../components/FadeInView';
import { FeedbackToast } from '../components/FeedbackToast';
import { ForecastCard } from '../components/ForecastCard';
import { LoadingView } from '../components/LoadingView';
import { ScreenBackground } from '../components/ScreenBackground';
import { HourlyTemperatureChart } from '../components/HourlyTemperatureChart';
import { WeatherAdviceCard } from '../components/WeatherAdviceCard';
import { WeatherCalendarCard } from '../components/WeatherCalendarCard';
import { WeatherCard } from '../components/WeatherCard';
import { useClothingAdvice } from '../hooks/useClothingAdvice';
import { useFavorites } from '../hooks/useFavorites';
import { useWeather } from '../hooks/useWeather';
import { CityDetailsScreenProps } from '../navigation/types';
import { saveLastKnownNotificationSummary } from '../storage/notificationStorage';
import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { buildNotificationSummary } from '../utils/notificationSummary';
import { formatLocationSubtitle } from '../utils/settlementSearch';

export function CityDetailsScreen({ navigation, route }: CityDetailsScreenProps) {
  const { location } = route.params;
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const { favoritesError, defaultLocation, isFavorite, toggleFavorite, setDefaultLocation } =
    useFavorites();
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const { weather, isLoading, error, refresh } = useWeather(location);
  const advice = useClothingAdvice(weather);
  const favorite = isFavorite(location);
  const isDefault = defaultLocation?.id === location.id;
  const canFavoriteLocation = location.source !== 'current';

  const showFeedback = (message: string) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), 2200);
  };

  const handleToggleFavorite = async () => {
    await toggleFavorite(location);
    showFeedback(favorite ? 'Премахнато от любими.' : 'Добавено в любими.');
  };

  const handleSetDefault = async () => {
    await setDefaultLocation(location);
    showFeedback('Основната локация е обновена.');
  };

  useEffect(() => {
    if (!weather) {
      return;
    }

    void saveLastKnownNotificationSummary({
      locationId: location.id,
      locationName: location.name,
      body: buildNotificationSummary(location, weather, advice),
      updatedAt: new Date().toISOString(),
    });
  }, [advice, location, weather]);

  const handlePullRefresh = async () => {
    setIsPullRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsPullRefreshing(false);
    }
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
          <Text style={styles.eyebrow}>Подробна прогноза</Text>
          <Text style={styles.title}>{location.name}</Text>
          <Text style={styles.subtitle}>
            {formatLocationSubtitle(location) ||
              'Текущи показатели и кратка 3-дневна прогноза.'}
          </Text>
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
        {weather?.calendarForecast ? (
          <FadeInView delay={120}>
            <HourlyTemperatureChart points={weather.hourlyTemperature} />
          </FadeInView>
        ) : null}

        {error || favoritesError ? (
          <View style={styles.inlineErrorCard}>
            {error ? <Text style={styles.inlineError}>{error}</Text> : null}
            {favoritesError ? <Text style={styles.inlineError}>{favoritesError}</Text> : null}
          </View>
        ) : null}
        <View style={styles.actionsCard}>
          <View style={styles.secondaryActions}>
            {canFavoriteLocation ? (
              <Pressable
                onPress={() => void handleToggleFavorite()}
                style={[styles.secondaryActionButton, favorite && styles.selectedActionButton]}
              >
                <Text style={[styles.secondaryActionText, favorite && styles.selectedActionText]}>
                  {favorite ? 'Премахни от любими' : 'Добави в любими'}
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => void handleSetDefault()}
              style={[styles.secondaryActionButton, isDefault && styles.selectedActionButton]}
            >
              <Text style={[styles.secondaryActionText, isDefault && styles.selectedActionText]}>
                {isDefault ? 'Основна локация' : 'Задай като основна'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.forecastSection}>
          <View style={styles.forecastHeader}>
            <Text style={styles.sectionTitle}>3-дневна прогноза</Text>
            <Text style={styles.sectionSubtitle}>Минимални и максимални температури</Text>
          </View>
          <View style={styles.forecastList}>
            {weather?.forecast.map((forecastDay) => (
              <ForecastCard
                key={`${location.id}-${forecastDay.date}`}
                forecastDay={forecastDay}
              />
            ))}
          </View>
        </View>

        {weather?.calendarForecast ? (
          <FadeInView delay={160}>
            <WeatherCalendarCard
              days={weather.calendarForecast}
              hourlyTemperature={weather.hourlyTemperature}
            />
          </FadeInView>
        ) : null}
      </ScrollView>
      <AppBottomNav activeSection="Cities" navigation={navigation} />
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
      gap: 8,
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
    },
    inlineErrorCard: {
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
    inlineInfo: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.text,
    },
    actionsCard: {
      borderRadius: 28,
      padding: 16,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    refreshButton: {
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
      shadowOpacity: 0.22,
      shadowRadius: 16,
      elevation: 6,
    },
    refreshButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.primaryText,
    },
    secondaryActions: {
      gap: 10,
    },
    secondaryActionButton: {
      alignItems: 'center',
      borderRadius: 999,
      paddingVertical: 14,
      paddingHorizontal: 16,
      backgroundColor: colors.cardStrong,
      borderWidth: 1,
      borderColor: colors.border,
    },
    selectedActionButton: {
      borderColor: colors.primary,
      backgroundColor: colors.chip,
    },
    secondaryActionText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    selectedActionText: {
      color: colors.chipText,
    },
    forecastSection: {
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
      shadowRadius: 20,
      elevation: 6,
      gap: 16,
    },
    forecastHeader: {
      gap: 6,
    },
    sectionTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
    },
    sectionSubtitle: {
      fontSize: 14,
      color: colors.mutedText,
    },
    forecastList: {
      gap: 12,
    },
  });
}
