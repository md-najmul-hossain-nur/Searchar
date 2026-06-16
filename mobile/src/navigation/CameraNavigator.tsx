import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

import { CameraHomeScreen }     from '@screens/camera/CameraHomeScreen';
import { FeedsScreen }          from '@screens/camera/FeedsScreen';
import { UploadFeedScreen }     from '@screens/camera/UploadFeedScreen';
import { EarningsScreen }       from '@screens/camera/EarningsScreen';
import { FeedScreen }           from '@screens/user/FeedScreen';
import { ProfileScreen }        from '@screens/user/ProfileScreen';
import { NotificationsScreen }  from '@screens/user/NotificationsScreen';
import { EditProfileScreen }    from '@screens/shared/EditProfileScreen';
import { ChangePasswordScreen } from '@screens/shared/ChangePasswordScreen';
import { CreatePostScreen }     from '@screens/shared/CreatePostScreen';
import { WithdrawalScreen }     from '@screens/camera/WithdrawalScreen';
import { DonationScreen }       from '@screens/user/DonationScreen';
import { PostDetailScreen }     from '@screens/shared/PostDetailScreen';
import { NearbyServicesScreen } from '@screens/shared/NearbyServicesScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CameraTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.roles.contributor,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border },
        tabBarLabelStyle: { fontSize: 10 },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            [Routes.CameraHome]:    'home',
            [Routes.Feeds]:         'videocam',
            [Routes.CommunityFeed]: 'newspaper',
            [Routes.Earnings]:      'cash',
            [Routes.Profile]:       'person',
          };
          return <Ionicons name={icons[route.name] ?? 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name={Routes.CameraHome}    component={CameraHomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name={Routes.Feeds}         component={FeedsScreen}      options={{ title: 'My Feeds' }} />
      <Tab.Screen name={Routes.CommunityFeed} component={FeedScreen}       options={{ title: 'Feed' }} />
      <Tab.Screen name={Routes.Earnings}      component={EarningsScreen}   options={{ title: 'Earnings' }} />
      <Tab.Screen name={Routes.Profile}       component={ProfileScreen}    options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export function CameraNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CameraTabs"            component={CameraTabs} />
      <Stack.Screen name={Routes.UploadFeed}     component={UploadFeedScreen} />
      <Stack.Screen name={Routes.Notifications}  component={NotificationsScreen} />
      <Stack.Screen name={Routes.EditProfile}    component={EditProfileScreen} />
      <Stack.Screen name={Routes.ChangePassword} component={ChangePasswordScreen} />
      <Stack.Screen name={Routes.CreatePost}     component={CreatePostScreen} />
      <Stack.Screen name={Routes.Withdrawal}     component={WithdrawalScreen} />
      <Stack.Screen name={Routes.Donation}       component={DonationScreen} />
      <Stack.Screen name={Routes.PostDetail}     component={PostDetailScreen} />
      <Stack.Screen name={Routes.NearbyServices} component={NearbyServicesScreen} />
    </Stack.Navigator>
  );
}
