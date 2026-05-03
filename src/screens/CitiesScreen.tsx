import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { AppBottomNav } from '../components/AppBottomNav';
import { CityListItem } from '../components/CityListItem';
import { FeedbackToast } from '../components/FeedbackToast';
import { LocationSearchBar } from '../components/LocationSearchBar';
import { LocationSearchResult } from '../components/LocationSearchResult';
import { ScreenBackground } from '../components/ScreenBackground';
import { BULGARIAN_CITIES } from '../data/cities';
import { useLocationSearch } from '../hooks/useLocationSearch';
import { useFavorites } from '../hooks/useFavorites';
import { CitiesScreenProps } from '../navigation/types';
import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';
import { AppLocation } from '../types/location';

export function CitiesScreen({ navigation }: CitiesScreenProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const {
    query,
    setQuery,
    localResults,
    onlineResults,
    isSearchingOnline,
    searchError,
    searchOnline,
    clearSearch,
  } = useLocationSearch();
  const { defaultLocation, isFavorite, toggleFavorite, setDefaultLocation } = useFavorites();
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const hasQuery = query.trim().length >= 2;
  const displayedLocations: AppLocation[] = hasQuery ? localResults : BULGARIAN_CITIES;

  const showFeedback = (message: string) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), 2200);
  };

  const handleToggleFavorite = async (location: AppLocation) => {
    const wasFavorite = isFavorite(location);
    await toggleFavorite(location);
    showFeedback(wasFavorite ? 'Премахнато от любими.' : 'Добавено в любими.');
  };

  const handleSetDefault = async (location: AppLocation) => {
    await setDefaultLocation(location);
    showFeedback('Основната локация е обновена.');
  };

  return (
    <ScreenBackground>
      <FeedbackToast message={feedbackMessage} />
      <View style={styles.screen}>
        <FlatList
          data={displayedLocations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.headerWrapper}>
              <View style={styles.headerCard}>
                <Text style={styles.eyebrow}>Избор на локация</Text>
                <Text style={styles.title}>Градове и търсене</Text>
                <Text style={styles.subtitle}>
                  Потърсете населено място в България от локалния списък или използвайте онлайн
                  търсене за други държави.
                </Text>
              </View>

              <LocationSearchBar
                query={query}
                onChangeQuery={setQuery}
                onSearchOnline={() => void searchOnline()}
                onClear={clearSearch}
                isSearchingOnline={isSearchingOnline}
              />

              {hasQuery ? (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    {localResults.length > 0 ? 'Локални резултати' : 'Няма локални резултати'}
                  </Text>
                  <Text style={styles.sectionSubtitle}>
                    Онлайн търсенето може да намери и международни локации.
                  </Text>
                </View>
              ) : (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Популярни български градове</Text>
                  <Text style={styles.sectionSubtitle}>Бърз избор от основния списък.</Text>
                </View>
              )}
            </View>
          }
          renderItem={({ item }) => (
          <CityListItem
              location={item}
              isFavorite={isFavorite(item)}
              isDefault={defaultLocation?.id === item.id}
              onToggleFavorite={item.source === 'current' ? undefined : () => void handleToggleFavorite(item)}
              onSetDefault={() => void handleSetDefault(item)}
              onPress={() => navigation.navigate('CityDetails', { location: item })}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListFooterComponent={
            <View style={styles.footer}>
              {searchError ? <Text style={styles.errorText}>{searchError}</Text> : null}

              {onlineResults.length > 0 ? (
                <View style={styles.onlineSection}>
                  <Text style={styles.sectionTitle}>Онлайн резултати</Text>
                  <View style={styles.onlineList}>
                    {onlineResults.map((location) => (
                      <LocationSearchResult
                        key={location.id}
                        location={location}
                        isFavorite={isFavorite(location)}
                        isDefault={defaultLocation?.id === location.id}
                        onToggleFavorite={location.source === 'current' ? undefined : () => void handleToggleFavorite(location)}
                        onSetDefault={() => void handleSetDefault(location)}
                        onPress={() => navigation.navigate('CityDetails', { location })}
                      />
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
          }
        />
      </View>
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
    },
    headerWrapper: {
      marginBottom: 18,
      gap: 16,
    },
    headerCard: {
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
    sectionHeader: {
      gap: 4,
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
    sectionTitle: {
      fontSize: 21,
      fontWeight: '800',
      color: colors.textOnHero,
    },
    sectionSubtitle: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.mutedTextOnHero,
    },
    separator: {
      height: 14,
    },
    footer: {
      paddingTop: 16,
      gap: 16,
    },
    errorText: {
      borderRadius: 18,
      padding: 14,
      backgroundColor: colors.card,
      color: colors.danger,
      fontSize: 15,
      lineHeight: 22,
    },
    onlineSection: {
      gap: 12,
    },
    onlineList: {
      gap: 12,
    },
  });
}
