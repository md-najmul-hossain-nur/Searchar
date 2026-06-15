import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiClient } from '@api/client';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';

export function BroadcastScreen() {
  const [message, setMessage] = useState('');
  const [area, setArea]       = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!message.trim()) {
      Toast.show({ type: 'error', text1: 'Message is required' }); return;
    }
    setLoading(true);
    try {
      const { data } = await apiClient.post('/mobile_police.php?action=request_broadcast', { message, area });
      if (data.success) {
        Toast.show({ type: 'success', text1: 'Broadcast request sent to admin' });
        setMessage(''); setArea('');
      } else {
        Toast.show({ type: 'error', text1: data.error ?? 'Failed' });
      }
    } catch (err: unknown) {
      Toast.show({ type: 'error', text1: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Request Broadcast</Text>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.info}>
            Your broadcast request will be reviewed by an admin before being sent to the public.
          </Text>

          <Input
            label="Broadcast Message *"
            placeholder="Describe the emergency or public safety message..."
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={5}
            leftIcon="megaphone-outline"
          />
          <Input
            label="Affected Area"
            placeholder="e.g. Mirpur, Dhaka"
            value={area}
            onChangeText={setArea}
            leftIcon="location-outline"
          />

          <Button
            label="Send Broadcast Request"
            onPress={submit}
            loading={loading}
            fullWidth
            size="lg"
            variant="danger"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.roles.policeman, padding: 16 },
  title:  { fontSize: 20, fontWeight: '800', color: '#fff' },
  body:   { padding: 20, gap: 4 },
  info:   { fontSize: 13, color: Colors.textSecondary, lineHeight: 20, marginBottom: 20, backgroundColor: '#fff8e1', padding: 12, borderRadius: 8 },
});
