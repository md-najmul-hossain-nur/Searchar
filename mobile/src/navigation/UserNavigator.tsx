import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import { useAppStore } from '@store/app.store';

import { HomeScreen }          from '@screens/user/HomeScreen';
import { FeedScreen }          from '@screens/user/FeedScreen';
import { MissingPersonsScreen }from '@screens/user/MissingPersonsScreen';
import { ReportMissingScreen } from '@screens/user/ReportMissingScreen';
import { ProfileScreen }       from '@screens/user/ProfileScreen';
import { NotificationsScreen } from '@screens/user/NotificationsScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeTabs() {
  const unread = useAppStore((s) => s.unreadNotifications);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            [Routes.UserHome]:       'home',
            [Routes.Feed]:           'newspaper',
            [Routes.MissingPersons]: 'search',
            [Routes.Profile]:        'person',
          };
          return <Ionicons name={icons[route.name] ?? 'ellipse'} size={size} color={color} />;
        },
        tabBarBadge: route.name === Routes.UserHome && unread > 0 ? unread : undefined,
      })}
    >
      <Tab.Screen name={Routes.UserHome}       component={HomeScreen}           options={{ title: 'Home' }} />
      <Tab.Screen name={Routes.Feed}           component={FeedScreen}           options={{ title: 'Feed' }} />
      <Tab.Screen name={Routes.MissingPersons} component={MissingPersonsScreen} options={{ title: 'Missing' }} />
      <Tab.Screen name={Routes.Profile}        component={ProfileScreen}        options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export function UserNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeTabs"          component={HomeTabs} />
      <Stack.Screen name={Routes.ReportMissing}  component={ReportMissingScreen} />
      <Stack.Screen name={Routes.Notifications}  component={NotificationsScreen} />
    </Stack.Navigator>
  );
}
