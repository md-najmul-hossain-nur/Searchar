import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

import { PoliceHomeScreen }    from '@screens/police/PoliceHomeScreen';
import { CasesScreen }         from '@screens/police/CasesScreen';
import { BroadcastScreen }     from '@screens/police/BroadcastScreen';
import { FeedScreen }          from '@screens/user/FeedScreen';
import { ProfileScreen }       from '@screens/user/ProfileScreen';
import { NotificationsScreen } from '@screens/user/NotificationsScreen';
import { EditProfileScreen }   from '@screens/shared/EditProfileScreen';
import { ChangePasswordScreen }from '@screens/shared/ChangePasswordScreen';
import { CreatePostScreen }        from '@screens/shared/CreatePostScreen';
import { RedZoneScreen }           from '@screens/police/RedZoneScreen';
import { VolunteerProofsScreen }   from '@screens/police/VolunteerProofsScreen';
import { DonationScreen }          from '@screens/user/DonationScreen';
import { PostDetailScreen }        from '@screens/shared/PostDetailScreen';
import { NearbyServicesScreen }    from '@screens/shared/NearbyServicesScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PoliceTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.roles.policeman,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border },
        tabBarLabelStyle: { fontSize: 10 },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            [Routes.PoliceHome]:    'shield',
            [Routes.Cases]:         'document-text',
            [Routes.CommunityFeed]: 'newspaper',
            [Routes.Broadcast]:     'megaphone',
            [Routes.Profile]:       'person',
          };
          return <Ionicons name={icons[route.name] ?? 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name={Routes.PoliceHome}    component={PoliceHomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name={Routes.Cases}         component={CasesScreen}      options={{ title: 'Cases' }} />
      <Tab.Screen name={Routes.CommunityFeed} component={FeedScreen}       options={{ title: 'Feed' }} />
      <Tab.Screen name={Routes.Broadcast}     component={BroadcastScreen}  options={{ title: 'Broadcast' }} />
      <Tab.Screen name={Routes.Profile}       component={ProfileScreen}    options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export function PoliceNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PoliceTabs"            component={PoliceTabs} />
      <Stack.Screen name={Routes.Notifications}  component={NotificationsScreen} />
      <Stack.Screen name={Routes.EditProfile}    component={EditProfileScreen} />
      <Stack.Screen name={Routes.ChangePassword} component={ChangePasswordScreen} />
      <Stack.Screen name={Routes.CreatePost}     component={CreatePostScreen} />
      <Stack.Screen name={Routes.RedZone}        component={RedZoneScreen} />
      <Stack.Screen name={Routes.VolunteerProofs}component={VolunteerProofsScreen} />
      <Stack.Screen name={Routes.Donation}       component={DonationScreen} />
      <Stack.Screen name={Routes.PostDetail}     component={PostDetailScreen} />
      <Stack.Screen name={Routes.NearbyServices} component={NearbyServicesScreen} />
    </Stack.Navigator>
  );
}
