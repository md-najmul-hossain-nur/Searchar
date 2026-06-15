import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '@store/auth.store';
import { Colors } from '@constants/colors';

import { AuthNavigator } from './AuthNavigator';
import { UserNavigator } from './UserNavigator';
import { VolunteerNavigator } from './VolunteerNavigator';
import { PoliceNavigator } from './PoliceNavigator';
import { CameraNavigator } from './CameraNavigator';

const Root = createNativeStackNavigator();

export function RootNavigator() {
  const { isAuthenticated, isLoading, user, initialize } = useAuthStore();

  useEffect(() => { initialize(); }, [initialize]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.primary }}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  const RoleNavigator = () => {
    if (!isAuthenticated || !user) return <AuthNavigator />;
    switch (user.role) {
      case 'volunteer':   return <VolunteerNavigator />;
      case 'policeman':   return <PoliceNavigator />;
      case 'contributor': return <CameraNavigator />;
      default:            return <UserNavigator />;
    }
  };

  return (
    <NavigationContainer>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        <Root.Screen name="App" component={RoleNavigator} />
      </Root.Navigator>
    </NavigationContainer>
  );
}
