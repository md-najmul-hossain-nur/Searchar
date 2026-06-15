import React, { useState } from 'react';
import {
  View, TextInput, Text, TouchableOpacity,
  StyleSheet, ViewStyle, TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@constants/colors';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

export function Input({
  label, error, leftIcon, rightIcon, onRightIconPress,
  containerStyle, isPassword = false, ...rest
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const hasError = Boolean(error);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.row, hasError && styles.rowError]}>
        {leftIcon && (
          <Ionicons name={leftIcon} size={20} color={Colors.textSecondary} style={styles.leftIcon} />
        )}
        <TextInput
          style={[styles.input, leftIcon && styles.inputWithLeft]}
          placeholderTextColor={Colors.placeholder}
          secureTextEntry={isPassword && !showPassword}
          autoCapitalize="none"
          {...rest}
        />
        {(isPassword || rightIcon) && (
          <TouchableOpacity
            onPress={isPassword ? () => setShowPassword((s) => !s) : onRightIconPress}
            style={styles.rightIcon}
          >
            <Ionicons
              name={isPassword ? (showPassword ? 'eye-off' : 'eye') : rightIcon!}
              size={20}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {hasError && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:       { marginBottom: 16 },
  label:         { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  row:           {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  rowError:      { borderColor: Colors.error },
  leftIcon:      { marginRight: 8 },
  rightIcon:     { padding: 4 },
  input:         { flex: 1, height: 48, fontSize: 15, color: Colors.text },
  inputWithLeft: { paddingLeft: 0 },
  error:         { color: Colors.error, fontSize: 12, marginTop: 4 },
});
