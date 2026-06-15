import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '@store/auth.store';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import Toast from 'react-native-toast-message';

export function RegisterScreen() {
  const navigation = useNavigation<any>();
  const { register } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail]       = useState('');
  const [mobile, setMobile]     = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleRegister() {
    if (!fullName.trim()) {
      Toast.show({ type: 'error', text1: 'Full name is required' }); return;
    }
    if (!email && !mobile) {
      Toast.show({ type: 'error', text1: 'Email or mobile number required' }); return;
    }
    if (password.length < 6) {
      Toast.show({ type: 'error', text1: 'Password must be at least 6 characters' }); return;
    }
    if (password !== confirm) {
      Toast.show({ type: 'error', text1: 'Passwords do not match' }); return;
    }
    setLoading(true);
    try {
      await register({ full_name: fullName.trim(), email: email || undefined, mobile: mobile || undefined, password });
    } catch (err: unknown) {
      Toast.show({ type: 'error', text1: 'Registration failed', text2: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join Searchar as a public user</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name *"
            placeholder="Your full name"
            value={fullName}
            onChangeText={setFullName}
            leftIcon="person-outline"
            autoCapitalize="words"
          />
          <Input
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={setEmail}
            leftIcon="mail-outline"
            keyboardType="email-address"
          />
          <Input
            label="Mobile Number"
            placeholder="01XXXXXXXXX"
            value={mobile}
            onChangeText={setMobile}
            leftIcon="call-outline"
            keyboardType="phone-pad"
          />
          <Input
            label="Password *"
            placeholder="Min. 6 characters"
            value={password}
            onChangeText={setPassword}
            leftIcon="lock-closed-outline"
            isPassword
          />
          <Input
            label="Confirm Password *"
            placeholder="Repeat your password"
            value={confirm}
            onChangeText={setConfirm}
            leftIcon="lock-closed-outline"
            isPassword
          />

          <Text style={styles.note}>
            Volunteers, Police Officers, and Camera Contributors must register through the website.
          </Text>

          <Button
            label="Create Account"
            onPress={handleRegister}
            loading={loading}
            fullWidth
            size="lg"
            style={{ marginTop: 8 }}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate(Routes.Login)}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: Colors.background },
  header:    { backgroundColor: Colors.primary, padding: 28, paddingTop: 60 },
  backBtn:   { marginBottom: 16 },
  backText:  { color: 'rgba(255,255,255,0.8)', fontSize: 15 },
  title:     { fontSize: 26, fontWeight: '800', color: '#fff' },
  subtitle:  { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  form:      { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, padding: 28, paddingTop: 32, flex: 1 },
  note:      { backgroundColor: '#fff3e0', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13, color: '#e65100', lineHeight: 18 },
  loginRow:  { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  loginText: { color: Colors.textSecondary, fontSize: 14 },
  loginLink: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
});
