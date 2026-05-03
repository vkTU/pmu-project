import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AboutScreen } from '../screens/AboutScreen';
import { CitiesScreen } from '../screens/CitiesScreen';
import { CityDetailsScreen } from '../screens/CityDetailsScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useAppTheme } from '../theme/useAppTheme';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { colors } = useAppTheme();

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={({ route }) => ({
          headerTransparent: true,
          headerStyle: {
            backgroundColor: 'transparent',
          },
          headerTintColor: colors.headerTint,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
            color: colors.headerTint,
          },
          headerShadowVisible: false,
          animation:
            route.name === 'CityDetails'
              ? 'slide_from_right'
              : route.name === 'About'
                ? 'fade'
                : 'none',
          contentStyle: {
            backgroundColor: 'transparent',
          },
        })}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Начало' }} />
        <Stack.Screen name="Cities" component={CitiesScreen} options={{ title: 'Градове' }} />
        <Stack.Screen
          name="CityDetails"
          component={CityDetailsScreen}
          options={({ route }) => ({ title: route.params.location.name })}
        />
        <Stack.Screen
          name="Favorites"
          component={FavoritesScreen}
          options={{ title: 'Любими' }}
        />
        <Stack.Screen
          name="About"
          component={AboutScreen}
          options={{ title: 'За приложението' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Настройки' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
