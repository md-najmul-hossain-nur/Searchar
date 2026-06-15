import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Colors } from '@constants/colors';

interface Props {
  uri?: string | null;
  name?: string;
  size?: number;
  role?: string;
}

function initials(name?: string): string {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export function Avatar({ uri, name, size = 44, role }: Props) {
  const bg = role ? (Colors.roles as Record<string, string>)[role] ?? Colors.primary : Colors.primary;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      />
    );
  }

  return (
    <View style={[styles.placeholder, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image:       { resizeMode: 'cover' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  initials:    { color: '#fff', fontWeight: '700' },
});
