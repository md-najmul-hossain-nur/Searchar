import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/auth.store';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import Toast from 'react-native-toast-message';

const ROLES = [
  {
    key: 'user',
    label: 'Public User',
    desc: 'Report missing persons, follow alerts, donate',
    icon: 'person-outline' as const,
    color: Colors.primary,
  },
  {
    key: 'volunteer',
    label: 'Volunteer',
    desc: 'Accept missions, help in rescue operations',
    icon: 'shield-checkmark-outline' as const,
    color: Colors.roles.volunteer,
  },
  {
    key: 'policeman',
    label: 'Police Officer',
    desc: 'Manage cases, issue broadcasts, review proofs',
    icon: 'shield-outline' as const,
    color: Colors.roles.policeman,
  },
  {
    key: 'contributor',
    label: 'Camera Contributor',
    desc: 'Share CCTV feeds, earn from recordings',
    icon: 'videocam-outline' as const,
    color: Colors.roles.contributor,
  },
];

export function RegisterScreen() {
  const navigation   = useNavigation<any>();
  const { register } = useAuthStore();

  const [step, setStep]         = useState<'role' | 'form'>('role');
  const [selectedRole, setRole] = useState('user');
  const [fullName, setFullName] = useState('');
  const [email, setEmail]       = useState('');
  const [mobile, setMobile]     = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [loading, setLoading]   = useState(false);

  const roleInfo = ROLES.find((r) => r.key === selectedRole)!;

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
      await register({
        full_name: fullName.trim(),
        email: email || undefined,
        mobile: mobile || undefined,
        password,
        role: selectedRole,
      });
    } catch (err: unknown) {
      Toast.show({ type: 'error', text1: 'Registration failed', text2: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }

  // STEP 1 — Role picker
  if (step === 'role') {
    return (
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="rgba(255,255,255,0.9)" />
          </TouchableOpacity>
          <Text style={styles.title}>Join Searchar</Text>
          <Text style={styles.subtitle}>Choose your role to get started</Text>
        </View>

        <View style={styles.roleGrid}>
          {ROLES.map((r) => {
            const active = selectedRole === r.key;
            return (
              <TouchableOpacity
                key={r.key}
                style={[styles.roleCard, active && { borderColor: r.color, borderWidth: 2.5 }]}
                onPress={() => setRole(r.key)}
                activeOpacity={0.8}
              >
                <View style={[styles.roleIcon, { backgroundColor: r.color + '18' }]}>
                  <Ionicons name={r.icon} size={28} color={r.color} />
                </View>
                <Text style={[styles.roleLabel, active && { color: r.color }]}>{r.label}</Text>
                <Text style={styles.roleDesc}>{r.desc}</Text>
                {active && (
                  <View style={[styles.checkBadge, { backgroundColor: r.color }]}>
                    <Ionicons name="checkmark" size={13} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Button
            label={`Continue as ${roleInfo.label}`}
            onPress={() => setStep('form')}
            fullWidth
            size="lg"
            style={{ backgroundColor: roleInfo.color }}
          />
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate(Routes.Login)}>
              <Text style={[styles.loginLink, { color: roleInfo.color }]}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  // STEP 2 — Registration form
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={[styles.header, { backgroundColor: roleInfo.color }]}>
          <TouchableOpacity onPress={() => setStep('role')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="rgba(255,255,255,0.9)" />
          </TouchableOpacity>
          <View style={styles.headerRoleRow}>
            <Ionicons name={roleInfo.icon} size={22} color="#fff" />
            <Text style={styles.headerRoleLabel}>{roleInfo.label}</Text>
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Fill in your details below</Text>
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
            autoCapitalize="none"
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

          <Button
            label="Create Account"
            onPress={handleRegister}
            loading={loading}
            fullWidth
            size="lg"
            style={{ marginTop: 8, backgroundColor: roleInfo.color }}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate(Routes.Login)}>
              <Text style={[styles.loginLink, { color: roleInfo.color }]}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:      { flexGrow: 1, backgroundColor: Colors.background },
  header:         { backgroundColor: Colors.primary, padding: 24, paddingTop: 56, paddingBottom: 28 },
  backBtn:        { marginBottom: 14 },
  headerRoleRow:  { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  headerRoleLabel:{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  title:          { fontSize: 26, fontWeight: '800', color: '#fff' },
  subtitle:       { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  roleGrid:       { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12 },
  roleCard:       { width: '47%', backgroundColor: Colors.surface, borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: Colors.border, position: 'relative' },
  roleIcon:       { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  roleLabel:      { fontWeight: '700', fontSize: 14, color: Colors.text, marginBottom: 4 },
  roleDesc:       { fontSize: 11, color: Colors.textSecondary, lineHeight: 16 },
  checkBadge:     { position: 'absolute', top: 10, right: 10, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  footer:         { padding: 20, paddingTop: 4 },
  form:           { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, padding: 28, paddingTop: 32, flex: 1 },
  loginRow:       { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  loginText:      { color: Colors.textSecondary, fontSize: 14 },
  loginLink:      { fontSize: 14, fontWeight: '700' },
});
