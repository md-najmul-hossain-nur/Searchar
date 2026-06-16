import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@api/client';
import { Card } from '@components/ui/Card';
import { Input } from '@components/ui/Input';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { formatRelativeTime } from '@utils/formatters';
import Toast from 'react-native-toast-message';

interface WithdrawData {
  total_feeds: number;
  total_earned: number;
  withdrawn: number;
  available: number;
  rate_per_hour: number;
  total_hours: number;
  history: Array<{ id: number; method: string; amount: number; status: string; created_at: string }>;
}

const METHODS = ['bKash', 'Nagad'] as const;
const statusVariant: Record<string, 'success'|'warning'|'error'|'default'> = {
  paid: 'success', approved: 'success', pending: 'warning', rejected: 'error',
};

export function WithdrawalScreen() {
  const navigation  = useNavigation<any>();
  const queryClient = useQueryClient();

  const [method, setMethod]   = useState<'bKash'|'Nagad'>('bKash');
  const [account, setAccount] = useState('');
  const [amount, setAmount]   = useState('');
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['withdrawals'],
    queryFn: async () => {
      const { data } = await apiClient.get('/mobile_withdraw.php');
      return (data.data as WithdrawData);
    },
  });

  const mutation = useMutation({
    mutationFn: () => {
      const amt = parseFloat(amount);
      if (!account.trim()) throw new Error('Account number is required');
      if (!amt || amt < 200) throw new Error('Minimum withdrawal is BDT 200');
      if (amt > (data?.available ?? 0)) throw new Error(`Available is only BDT ${data?.available}`);
      return apiClient.post('/mobile_withdraw.php', { method, account, amount: amt });
    },
    onSuccess: () => {
      Toast.show({ type: 'success', text1: 'Withdrawal request submitted!' });
      setAccount(''); setAmount(''); setShowForm(false);
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  const d = data!;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Stream Earnings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.roles.contributor} />}
      >
        {/* Summary card */}
        <Card style={styles.summaryCard} padding={20}>
          <Text style={styles.summaryTitle}>Earnings Summary</Text>
          {[
            { label: 'Total Feeds',        value: `${d.total_feeds} feeds`,        icon: 'videocam-outline'  as const },
            { label: 'Hours Recorded',     value: `${d.total_hours} hrs`,          icon: 'time-outline'      as const },
            { label: 'Rate / Hour',        value: `৳${d.rate_per_hour}`,            icon: 'pricetag-outline'  as const },
            { label: 'Total Earned',       value: `৳${d.total_earned.toFixed(2)}`,  icon: 'wallet-outline'    as const },
            { label: 'Withdrawn',          value: `৳${d.withdrawn.toFixed(2)}`,     icon: 'checkmark-circle-outline' as const },
            { label: 'Available Balance',  value: `৳${d.available.toFixed(2)}`,     icon: 'cash-outline'      as const },
          ].map((r, i) => (
            <View key={r.label} style={[styles.summaryRow, i > 0 && { borderTopWidth: 1, borderTopColor: Colors.divider }]}>
              <View style={styles.summaryIcon}>
                <Ionicons name={r.icon} size={16} color={Colors.roles.contributor} />
              </View>
              <Text style={styles.summaryLabel}>{r.label}</Text>
              <Text style={[styles.summaryVal, r.label === 'Available Balance' && { color: Colors.success, fontWeight: '800' }]}>
                {r.value}
              </Text>
            </View>
          ))}
        </Card>

        {/* Withdrawal form */}
        {!showForm ? (
          <Button
            label={`Withdraw Now  (Available: ৳${d.available.toFixed(2)})`}
            onPress={() => {
              if (d.available < 200) {
                Alert.alert('Insufficient Balance', 'Minimum withdrawal is BDT 200. Keep streaming to earn more!');
                return;
              }
              setShowForm(true);
            }}
            fullWidth
            size="lg"
            style={{ backgroundColor: Colors.roles.contributor }}
          />
        ) : (
          <Card style={styles.formCard}>
            <Text style={styles.formTitle}>Withdrawal Form</Text>

            <Text style={styles.inputLabel}>Payment Method</Text>
            <View style={styles.methodRow}>
              {METHODS.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.methodBtn, method === m && styles.methodBtnActive]}
                  onPress={() => setMethod(m)}
                >
                  <Text style={[styles.methodText, method === m && styles.methodTextActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input
              label="Account Number"
              value={account}
              onChangeText={setAccount}
              leftIcon="call-outline"
              placeholder="01XXXXXXXXX"
              keyboardType="phone-pad"
            />
            <Input
              label="Amount (Min ৳200)"
              value={amount}
              onChangeText={setAmount}
              leftIcon="cash-outline"
              placeholder={`Max ৳${d.available.toFixed(2)}`}
              keyboardType="decimal-pad"
            />

            <View style={styles.formBtns}>
              <Button label="Cancel" onPress={() => setShowForm(false)} variant="ghost" style={{ flex: 1 }} />
              <Button label="Confirm" onPress={() => mutation.mutate()} loading={mutation.isPending} style={{ flex: 1 }} />
            </View>
          </Card>
        )}

        {/* History */}
        <Text style={styles.sectionTitle}>Transaction History</Text>
        {d.history.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={40} color={Colors.textDisabled} />
            <Text style={styles.emptyText}>No withdrawals yet</Text>
          </View>
        ) : (
          d.history.map((h) => (
            <Card key={h.id} style={styles.histCard} padding={14}>
              <View style={styles.histRow}>
                <View>
                  <Text style={styles.histMethod}>{h.method}</Text>
                  <Text style={styles.histDate}>{formatRelativeTime(h.created_at)}</Text>
                </View>
                <View style={styles.histRight}>
                  <Text style={styles.histAmount}>৳{parseFloat(String(h.amount)).toFixed(2)}</Text>
                  <Badge label={h.status} variant={statusVariant[h.status] ?? 'default'} />
                </View>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: Colors.background },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.roles.contributor, padding: 16, paddingTop: 20 },
  backBtn:        { width: 40, height: 40, justifyContent: 'center' },
  title:          { fontSize: 18, fontWeight: '800', color: '#fff' },
  body:           { padding: 16, gap: 14 },
  summaryCard:    { borderLeftWidth: 4, borderLeftColor: Colors.roles.contributor },
  summaryTitle:   { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: 12 },
  summaryRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  summaryIcon:    { width: 28, height: 28, borderRadius: 8, backgroundColor: Colors.roles.contributor + '15', alignItems: 'center', justifyContent: 'center' },
  summaryLabel:   { flex: 1, fontSize: 13, color: Colors.textSecondary },
  summaryVal:     { fontSize: 14, fontWeight: '600', color: Colors.text },
  formCard:       { padding: 16, gap: 6 },
  formTitle:      { fontSize: 16, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  inputLabel:     { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  methodRow:      { flexDirection: 'row', gap: 10, marginBottom: 12 },
  methodBtn:      { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center' },
  methodBtnActive:{ backgroundColor: Colors.roles.contributor, borderColor: Colors.roles.contributor },
  methodText:     { fontWeight: '600', fontSize: 14, color: Colors.textSecondary },
  methodTextActive:{ color: '#fff' },
  formBtns:       { flexDirection: 'row', gap: 10, marginTop: 8 },
  sectionTitle:   { fontSize: 15, fontWeight: '700', color: Colors.text },
  histCard:       { marginBottom: 0 },
  histRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  histMethod:     { fontWeight: '700', fontSize: 14, color: Colors.text },
  histDate:       { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  histRight:      { alignItems: 'flex-end', gap: 4 },
  histAmount:     { fontSize: 16, fontWeight: '800', color: Colors.roles.contributor },
  empty:          { alignItems: 'center', padding: 32, gap: 8 },
  emptyText:      { color: Colors.textSecondary },
});
