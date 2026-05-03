import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppBottomNav } from '../components/AppBottomNav';
import { ScreenBackground } from '../components/ScreenBackground';
import { AboutScreenProps } from '../navigation/types';
import { AppThemeColors } from '../theme/colors';
import { useAppTheme } from '../theme/useAppTheme';

export function AboutScreen({ navigation }: AboutScreenProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>Информация</Text>
          <Text style={styles.title}>За приложението</Text>
          <Text style={styles.lead}>
            Приложението показва актуално време и кратка прогноза за избрани локации. Данните
            се зареждат от Open-Meteo API, а интерфейсът е изцяло на български език.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Възможности</Text>
          <Text style={styles.paragraph}>
            Потребителят може да преглежда времето за София, да избира български градове, да
            търси други локации, да използва текущото местоположение и да запазва любими места.
          </Text>
        </View>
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
      gap: 18,
    },
    heroCard: {
      borderRadius: 30,
      padding: 22,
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
      gap: 8,
    },
    eyebrow: {
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.chipText,
    },
    card: {
      borderRadius: 28,
      padding: 22,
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
    title: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.text,
    },
    lead: {
      fontSize: 16,
      lineHeight: 26,
      color: colors.mutedText,
    },
    sectionTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
    },
    paragraph: {
      fontSize: 16,
      lineHeight: 26,
      color: colors.mutedText,
    },
  });
}
