import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBar } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SettingsScreen from '../screens/SettingsScreen';
import AboutFeaturesScreen from '../screens/AboutFeaturesScreen';
import ShareScreen from '../screens/ShareScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { Bounce } from '../components/anim';
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const ICONS = { Home: 'home', Search: 'search', Library: 'library', Settings: 'settings' };

function Soon({ name }) {
  const { user, signOut } = useAuth();
  return (
    <View style={s.soon}>
      <Text style={s.text}>{name} is coming in the next step</Text>
      {name === 'Settings' && (
        <Pressable onPress={signOut} style={s.out}>
          <Text style={s.text}>{user ? 'Sign Out' : 'Sign In'}</Text>
        </Pressable>
      )}
    </View>
  );
}

function Root({ screens, mini }) {
  const { user, ready, guest } = useAuth();
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 2200);
    return () => clearTimeout(t);
  }, []);

  if (!waited || !ready) return <SplashScreen />;
  if (!user && !guest) return <LoginScreen />;

  return (
    <NavigationContainer theme={{ ...DarkTheme, colors: { ...DarkTheme.colors, background: 'transparent' } }}>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#160a2b' }, headerTintColor: '#fff', contentStyle: { backgroundColor: '#160a2b' }, animation: 'slide_from_right' }}>
        <Stack.Screen name="Tabs" options={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>{() => (
      <Tab.Navigator
        tabBar={(props) => <View>{mini}<BottomTabBar {...props} /></View>}
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#fff',
          tabBarInactiveTintColor: '#8E88AD',
          tabBarStyle: { backgroundColor: '#100C20', borderTopWidth: 0 },
          tabBarIcon: ({ color, size, focused }) => (
            <Bounce on={focused}><Ionicons name={focused ? ICONS[route.name] : ICONS[route.name] + '-outline'} size={size} color={color} /></Bounce>
          ),
        })}
      >
        {Object.keys(ICONS).map((n) => (
          <Tab.Screen key={n} name={n}>{() => screens[n] || (n === 'Settings' ? <SettingsScreen /> : <Soon name={n} />)}</Tab.Screen>
        ))}
      </Tab.Navigator>
        )}</Stack.Screen>
        <Stack.Screen name="About" component={AboutFeaturesScreen} options={{ title: 'About & Features' }} />
        <Stack.Screen name="Share" component={ShareScreen} options={{ title: 'Share Lumina' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function AppShell({ screens, mini }) {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Root screens={screens} mini={mini} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  soon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#fff' },
  out: { marginTop: 20, padding: 14, borderRadius: 14, backgroundColor: '#8B5CF6' },
});
