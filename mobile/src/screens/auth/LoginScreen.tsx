import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '@store/auth.store';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import Toast from 'react-native-toast-message';

export function LoginScreen() {
  const navigation = useNavigation<any>();
  const { login } = useAuthStore();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [loading, setLoading]       = useState(false);

  async function handleLogin() {
    if (!identifier.trim() || !password) {
      Toast.show({ type: 'error', text1: 'Enter email/phone and password' });
      return;
    }
    setLoading(true);
    try {
      await login({ identifier: identifier.trim(), password });
    } catch (err: unknown) {
      Toast.show({ type: 'error', text1: 'Login failed', text2: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoArea}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>S</Text>
          </View>
          <Text style={styles.appName}>Searchar</Text>
          <Text style={styles.tagline}>Public Safety Network</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>

          <Input
            label="Email or Phone"
            placeholder="Enter email or mobile number"
            value={identifier}
            onChangeText={setIdentifier}
            leftIcon="person-outline"
            keyboardType="email-address"
            autoComplete="email"
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            leftIcon="lock-closed-outline"
            isPassword
          />

          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={() => navigation.navigate(Routes.ForgotPassword)}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <Button
            label="Sign In"
            onPress={handleLogin}
            loading={loading}
            fullWidth
            size="lg"
            style={{ marginTop: 8 }}
          />

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate(Routes.Register)}>
              <Text style={styles.registerLink}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:    { flexGrow: 1, backgroundColor: Colors.background },
  logoArea:     { backgroundColor: Colors.primary, alignItems: 'center', paddingTop: 70, paddingBottom: 40 },
  logoCircle:   { width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoText:     { fontSize: 36, fontWeight: '900', color: Colors.primary },
  appName:      { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  tagline:      { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  form:         { flex: 1, backgroundColor: Colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -20, padding: 28, paddingTop: 32 },
  title:        { fontSize: 24, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  subtitle:     { fontSize: 14, color: Colors.textSecondary, marginBottom: 28 },
  forgotBtn:    { alignSelf: 'flex-end', marginBottom: 8 },
  forgotText:   { color: Colors.primary, fontSize: 13, fontWeight: '600' },
  dividerRow:   { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  divider:      { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText:  { marginHorizontal: 12, color: Colors.textSecondary, fontSize: 13 },
  registerRow:  { flexDirection: 'row', justifyContent: 'center' },
  registerText: { color: Colors.textSecondary, fontSize: 14 },
  registerLink: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
});
