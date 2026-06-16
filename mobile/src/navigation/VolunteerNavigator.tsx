import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

import { VolunteerHomeScreen } from '@screens/volunteer/VolunteerHomeScreen';
import { MissionsScreen }      from '@screens/volunteer/MissionsScreen';
import { AchievementsScreen }  from '@screens/volunteer/AchievementsScreen';
import { FeedScreen }          from '@screens/user/FeedScreen';
import { ProfileScreen }       from '@screens/user/ProfileScreen';
import { NotificationsScreen } from '@screens/user/NotificationsScreen';
import { SubmitProofScreen }   from '@screens/volunteer/SubmitProofScreen';
import { EditProfileScreen }   from '@screens/shared/EditProfileScreen';
import { ChangePasswordScreen }from '@screens/shared/ChangePasswordScreen';
import { CreatePostScreen }    from '@screens/shared/CreatePostScreen';
import { DonationScreen }      from '@screens/user/DonationScreen';
import { PostDetailScreen }    from '@screens/shared/PostDetailScreen';
import { NearbyServicesScreen }from '@screens/shared/NearbyServicesScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function VolunteerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.roles.volunteer,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border },
        tabBarLabelStyle: { fontSize: 10 },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            [Routes.VolunteerHome]: 'home',
            [Routes.Missions]:      'clipboard',
            [Routes.CommunityFeed]: 'newspaper',
            [Routes.Achievements]:  'trophy',
            [Routes.Profile]:       'person',
          };
          return <Ionicons name={icons[route.name] ?? 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name={Routes.VolunteerHome} component={VolunteerHomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name={Routes.Missions}      component={MissionsScreen}      options={{ title: 'Missions' }} />
      <Tab.Screen name={Routes.CommunityFeed} component={FeedScreen}          options={{ title: 'Feed' }} />
      <Tab.Screen name={Routes.Achievements}  component={AchievementsScreen}  options={{ title: 'Ranks' }} />
      <Tab.Screen name={Routes.Profile}       component={ProfileScreen}       options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export function VolunteerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="VolunteerTabs"         component={VolunteerTabs} />
      <Stack.Screen name={Routes.SubmitProof}    component={SubmitProofScreen} />
      <Stack.Screen name={Routes.Notifications}  component={NotificationsScreen} />
      <Stack.Screen name={Routes.EditProfile}    component={EditProfileScreen} />
      <Stack.Screen name={Routes.ChangePassword} component={ChangePasswordScreen} />
      <Stack.Screen name={Routes.CreatePost}     component={CreatePostScreen} />
      <Stack.Screen name={Routes.Donation}       component={DonationScreen} />
      <Stack.Screen name={Routes.PostDetail}     component={PostDetailScreen} />
      <Stack.Screen name={Routes.NearbyServices} component={NearbyServicesScreen} />
    </Stack.Navigator>
  );
}
