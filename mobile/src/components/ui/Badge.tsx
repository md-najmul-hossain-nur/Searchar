import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@constants/colors';

type Variant = 'success' | 'warning' | 'error' | 'info' | 'default';

interface Props {
  label: string;
  variant?: Variant;
}

const variantColors: Record<Variant, { bg: string; text: string }> = {
  success: { bg: '#e8f5e9', text: Colors.success },
  warning: { bg: '#fff8e1', text: Colors.warning },
  error:   { bg: '#ffebee', text: Colors.error },
  info:    { bg: '#e3f2fd', text: Colors.info },
  default: { bg: Colors.divider, text: Colors.textSecondary },
};

export function Badge({ label, variant = 'default' }: Props) {
  const { bg, text } = variantColors[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, alignSelf: 'flex-start' },
  text:  { fontSize: 12, fontWeight: '600' },
});
