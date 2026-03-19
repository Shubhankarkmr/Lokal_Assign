import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'nativewind';
import React from 'react';
import { View } from 'react-native';
import SongOptionsModal from '../components/SongOptionsModal';
import AlbumDetailsScreen from '../features/home/AlbumDetailsScreen';
import ArtistDetailsScreen from '../features/home/ArtistDetailsScreen';
import HomeScreen from '../features/home/HomeScreen';
import FavoritesScreen from '../features/library/FavoritesScreen';
import PlaylistDetailScreen from '../features/library/PlaylistDetailScreen';
import PlaylistsScreen from '../features/library/PlaylistsScreen';
import MiniPlayer from '../features/player/MiniPlayer';
import PlayerScreen from '../features/player/PlayerScreen';
import SearchScreen from '../features/search/SearchScreen';
import SettingsScreen from '../features/settings/SettingsScreen';
import { useSetupPlayer } from '../hooks/useSetupPlayer';
import { useTranslation } from '../hooks/useTranslation';
import { usePlayerStore } from '../store/usePlayerStore';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabNavigator = () => {
  const { colorScheme } = useColorScheme();
  const t = useTranslation();
  const isDark = colorScheme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? '#1e293b' : '#ffffff', // surfaceDark : background
          borderTopColor: isDark ? '#334155' : '#e2e8f0',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: isDark ? '#06b6d4' : '#0891b2', // primaryDark : primary
        tabBarInactiveTintColor: isDark ? '#94a3b8' : '#64748b',
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Favorites') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'Playlists') {
            iconName = focused ? 'musical-notes' : 'musical-notes-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t.home }} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} options={{ title: t.favorites }} />
      <Tab.Screen name="Playlists" component={PlaylistsScreen} options={{ title: t.playlists }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: t.settings }} />
    </Tab.Navigator>
  );
};

export default function AppNavigator() {
  useSetupPlayer();
  const { currentTrack } = usePlayerStore();
  const { colorScheme } = useColorScheme();

  const theme = colorScheme === 'dark' ? {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: '#06b6d4',
      background: '#0f172a',
      card: '#1e293b',
      text: '#f8fafc',
      border: '#334155',
      notification: '#ec4899',
    },
  } : {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: '#0891b2',
      background: '#ffffff',
      card: '#ffffff',
      text: '#0f172a',
      border: '#e2e8f0',
      notification: '#db2777',
    },
  };

  return (
    <NavigationContainer theme={theme}>
      <View style={{ flex: 1 }} className="bg-background dark:bg-backgroundDark">
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Group>
                <Stack.Screen name="MainTabs" component={TabNavigator} />
                <Stack.Screen name="Search" component={SearchScreen} />
                <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
                <Stack.Screen name="ArtistDetails" component={ArtistDetailsScreen} />
                <Stack.Screen name="AlbumDetails" component={AlbumDetailsScreen} />
            </Stack.Group>
            <Stack.Group screenOptions={{ presentation: 'modal' }}>
                <Stack.Screen name="Player" component={PlayerScreen} />
            </Stack.Group>
          </Stack.Navigator>
          
          {/* Persistent Mini Player (Outside Stack, above Tabs) */}
          {/* Note: In React Navigation, putting it here will overlap the whole stack including PlayerScreen if not careful.
             Ideally we want it visible only when not on PlayerScreen.
             Or we handle visibility inside MiniPlayer or render condition here.
          */}
          {currentTrack && <MiniPlayerWrapper />}
          
          <SongOptionsModal />
      </View>
    </NavigationContainer>
  );
}

// Wrapper to hide MiniPlayer on PlayerScreen using navigation state or just logic
// Ideally, when PlayerScreen is open, we don't show MiniPlayer.
// However, since PlayerScreen is a modal, the MiniPlayer remains in the background (MainTabs) if placed inside TabNavigator.
// Placed here at root, it stays on top of everything.
// We can use navigation container ref or useRoute to check, but easier is to let PlayerScreen cover it 
// OR just hide it if we can detect route. For now, let it be covered by Modal or stick to bottom.
// BUT effectively, if PlayerScreen is full screen modal, it covers the MiniPlayer.
const MiniPlayerWrapper = () => {
    // If we want to hide it explicitly when Player is open, we need navigation state.
    // For now, assuming Modal covers it is standard behavior.
    return <MiniPlayer />;
};
