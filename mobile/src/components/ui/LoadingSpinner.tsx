import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { Colors } from '@constants/colors';

interface Props {
  message?: string;
  fullScreen?: boolean;
  color?: string;
}

export function LoadingSpinner({ message, fullScreen = false, color = Colors.primary }: Props) {
  return (
    <View style={[styles.container, fullScreen && styles.fullScreen]}>
      <ActivityIndicator size="large" color={color} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { alignItems: 'center', justifyContent: 'center', padding: 24 },
  fullScreen: { flex: 1, backgroundColor: Colors.background },
  message:    { marginTop: 12, color: Colors.textSecondary, fontSize: 14 },
});
