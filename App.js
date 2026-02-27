import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import HomeScreen from './screens/HomeScreen';
import AddPillScreen from './screens/AddPillScreen';
import PillDetailsScreen from './screens/PillDetailsScreen';
import SettingsScreen from './screens/SettingsScreen';
import AboutScreen from './screens/AboutScreen';
import PrivacyPolicyScreen from './screens/PrivacyPolicyScreen';
import { ThemeProvider, ThemeContext } from './context/ThemeContext';
import { LanguageProvider, LanguageContext } from './context/LanguageContext';
import { registerForPushNotificationsAsync } from './services/NotificationService';
import { useContext, useEffect } from 'react';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Dolny pasek nawigacji
function MainTabs() {
  const { colors } = useContext(ThemeContext);
  const { t } = useContext(LanguageContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Leki') {
            iconName = focused ? 'medical' : 'medical-outline';
          } else if (route.name === 'Ustawienia') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabBarInactive,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarStyle: {
          paddingBottom: 5,
          height: 60,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          backgroundColor: colors.tabBar,
          position: 'absolute',
          shadowColor: '#000',
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
          borderTopWidth: 0,
        }
      })}
    >
      <Tab.Screen
        name="Leki"
        component={HomeScreen}
        options={{ title: t('homeTitle') }}
      />
      <Tab.Screen
        name="Ustawienia"
        component={SettingsScreen}
        options={{ title: t('settingsTitle') }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { colors } = useContext(ThemeContext);
  const { t } = useContext(LanguageContext);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddPill"
          component={AddPillScreen}
          options={{ title: t('addPillTitle') }}
        />
        <Stack.Screen
          name="PillDetails"
          component={PillDetailsScreen}
          options={{ title: t('pillHistoryTitle') }}
        />
        <Stack.Screen
          name="About"
          component={AboutScreen}
          options={{ title: t('aboutTitle') }}
        />
        <Stack.Screen
          name="PrivacyPolicy"
          component={PrivacyPolicyScreen}
          options={{ title: t('privacyPolicy') }}
        />
      </Stack.Navigator>
      <StatusBar style={colors.background === '#121212' ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

export default function App() {
  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppNavigator />
      </LanguageProvider>
    </ThemeProvider>
  );
}
