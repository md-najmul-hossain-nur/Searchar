import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { apiClient } from '@api/client';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';

export function ForgotPasswordScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  async function handleSubmit() {
    if (!email.trim()) {
      Toast.show({ type: 'error', text1: 'Enter your email address' }); return;
    }
    setLoading(true);
    try {
      const { data } = await apiClient.post('/forgot_password.php', { email: email.trim() });
      if (data.success) {
        setSent(true);
      } else {
        Toast.show({ type: 'error', text1: data.error ?? 'Request failed' });
      }
    } catch (err: unknown) {
      Toast.show({ type: 'error', text1: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>Enter your email and we'll send a reset link</Text>
        </View>

        <View style={styles.body}>
          {sent ? (
            <View style={styles.successBox}>
              <Text style={styles.successIcon}>✉️</Text>
              <Text style={styles.successTitle}>Check your email</Text>
              <Text style={styles.successText}>
                A password reset link has been sent to {email}
              </Text>
              <Button label="Back to Login" onPress={() => navigation.goBack()} style={{ marginTop: 20 }} />
            </View>
          ) : (
            <>
              <Input
                label="Email Address"
                placeholder="your@email.com"
                value={email}
                onChangeText={setEmail}
                leftIcon="mail-outline"
                keyboardType="email-address"
              />
              <Button
                label="Send Reset Link"
                onPress={handleSubmit}
                loading={loading}
                fullWidth
                size="lg"
              />
            </>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.background },
  header:       { backgroundColor: Colors.primary, padding: 28, paddingTop: 60 },
  back:         { color: 'rgba(255,255,255,0.8)', fontSize: 15, marginBottom: 16 },
  title:        { fontSize: 24, fontWeight: '800', color: '#fff' },
  subtitle:     { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  body:         { flex: 1, padding: 28, backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, paddingTop: 32 },
  successBox:   { alignItems: 'center', marginTop: 40 },
  successIcon:  { fontSize: 56, marginBottom: 16 },
  successTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  successText:  { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});
