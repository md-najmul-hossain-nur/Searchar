import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { profileApi } from '@api/profile.api';
import { Input } from '@components/ui/Input';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';

export function ChangePasswordScreen() {
  const navigation = useNavigation<any>();
  const [current, setCurrent] = useState('');
  const [next, setNext]       = useState('');
  const [confirm, setConfirm] = useState('');

  const mutation = useMutation({
    mutationFn: () => {
      if (!current || !next || !confirm) throw new Error('All fields are required');
      if (next.length < 6) throw new Error('New password must be at least 6 characters');
      if (next !== confirm) throw new Error('Passwords do not match');
      return profileApi.changePassword(current, next);
    },
    onSuccess: () => {
      Toast.show({ type: 'success', text1: 'Password changed successfully' });
      setCurrent(''); setNext(''); setConfirm('');
      navigation.goBack();
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Change Password</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Card style={styles.infoCard} padding={16}>
          <View style={styles.infoRow}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Colors.info} />
            <Text style={styles.infoText}>
              Use a strong password with at least 6 characters, including letters and numbers.
            </Text>
          </View>
        </Card>

        <Input
          label="Current Password"
          value={current}
          onChangeText={setCurrent}
          leftIcon="lock-closed-outline"
          placeholder="Enter your current password"
          isPassword
        />
        <Input
          label="New Password"
          value={next}
          onChangeText={setNext}
          leftIcon="key-outline"
          placeholder="Enter new password (min. 6 chars)"
          isPassword
        />
        <Input
          label="Confirm New Password"
          value={confirm}
          onChangeText={setConfirm}
          leftIcon="checkmark-circle-outline"
          placeholder="Repeat new password"
          isPassword
        />

        {next.length > 0 && (
          <View style={styles.strengthWrap}>
            <Text style={styles.strengthLabel}>Password strength:</Text>
            <View style={styles.strengthBar}>
              <View style={[styles.strengthFill, { width: `${Math.min(next.length / 12 * 100, 100)}%`, backgroundColor: next.length < 6 ? Colors.error : next.length < 10 ? Colors.warning : Colors.success }]} />
            </View>
            <Text style={{ fontSize: 11, color: next.length < 6 ? Colors.error : next.length < 10 ? Colors.warning : Colors.success }}>
              {next.length < 6 ? 'Too short' : next.length < 10 ? 'Good' : 'Strong'}
            </Text>
          </View>
        )}

        {next && confirm && next !== confirm && (
          <Text style={styles.mismatch}>Passwords do not match</Text>
        )}

        <Button
          label="Change Password"
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          fullWidth
          size="lg"
          style={{ marginTop: 16 }}
        />
        <Button
          label="Cancel"
          onPress={() => navigation.goBack()}
          variant="ghost"
          fullWidth
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: Colors.background },
  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn:       { width: 40, height: 40, justifyContent: 'center' },
  title:         { fontSize: 18, fontWeight: '800', color: Colors.text },
  body:          { padding: 16, gap: 6 },
  infoCard:      { marginBottom: 8 },
  infoRow:       { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  infoText:      { flex: 1, fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  strengthWrap:  { gap: 4 },
  strengthLabel: { fontSize: 12, color: Colors.textSecondary },
  strengthBar:   { height: 4, backgroundColor: Colors.divider, borderRadius: 2, overflow: 'hidden' },
  strengthFill:  { height: '100%', borderRadius: 2 },
  mismatch:      { fontSize: 12, color: Colors.error, marginTop: -2 },
});
