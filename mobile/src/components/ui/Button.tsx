import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors } from '@constants/colors';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size    = 'sm' | 'md' | 'lg';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export function Button({
  label, onPress, variant = 'primary', size = 'md',
  loading = false, disabled = false, style, textStyle, fullWidth = false,
}: Props) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.base,
        styles[`size_${size}`],
        styles[`variant_${variant}`],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={variant === 'outline' ? Colors.primary : '#fff'} size="small" />
        : <Text style={[styles.label, styles[`label_${variant}`], styles[`labelSize_${size}`], textStyle]}>{label}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base:             { borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  fullWidth:        { width: '100%' },
  disabled:         { opacity: 0.5 },

  size_sm:          { paddingVertical: 8,  paddingHorizontal: 16 },
  size_md:          { paddingVertical: 13, paddingHorizontal: 24 },
  size_lg:          { paddingVertical: 16, paddingHorizontal: 32 },

  variant_primary:  { backgroundColor: Colors.primary },
  variant_secondary:{ backgroundColor: Colors.accent },
  variant_outline:  { backgroundColor: 'transparent', borderWidth: 2, borderColor: Colors.primary },
  variant_ghost:    { backgroundColor: 'transparent' },
  variant_danger:   { backgroundColor: Colors.error },

  label:            { fontWeight: '700', letterSpacing: 0.3 },
  label_primary:    { color: '#fff' },
  label_secondary:  { color: '#fff' },
  label_outline:    { color: Colors.primary },
  label_ghost:      { color: Colors.primary },
  label_danger:     { color: '#fff' },

  labelSize_sm:     { fontSize: 13 },
  labelSize_md:     { fontSize: 15 },
  labelSize_lg:     { fontSize: 17 },
});
