import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@api/client';
import { useAuthStore } from '@store/auth.store';
import { Card } from '@components/ui/Card';
import { Colors } from '@constants/colors';

const QUICK_AMOUNTS = [200, 500, 1000];

interface DonationRecord {
  donation_id: number;
  donor_name: string;
  amount: string;
  tx_id: string;
  date: string;
}

export function DonationScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();

  const [receiverNumber, setReceiverNumber] = useState('01743094595');
  const [history, setHistory]       = useState<DonationRecord[]>([]);
  const [donorName, setDonorName]   = useState(user?.full_name ?? '');
  const [phone, setPhone]           = useState('');
  const [amount, setAmount]         = useState('');
  const [txId, setTxId]             = useState('');
  const [loading, setLoading]       = useState(false);
  const [fetching, setFetching]     = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await apiClient.get('/mobile_donation.php');
        if (data.success) {
          setHistory(data.history ?? []);
          if (data.receiver_number) setReceiverNumber(data.receiver_number);
        }
      } catch {}
      setFetching(false);
    })();
  }, []);

  async function submit() {
    const amt = parseFloat(amount);
    if (!donorName.trim())     { Alert.alert('Error', 'Please enter your name'); return; }
    if (!phone.trim())          { Alert.alert('Error', 'Please enter your bKash mobile number'); return; }
    if (isNaN(amt) || amt < 50) { Alert.alert('Error', 'Minimum donation amount is ৳50'); return; }
    if (!txId.trim())           { Alert.alert('Error', 'Please enter the bKash Transaction ID'); return; }

    setLoading(true);
    try {
      const { data } = await apiClient.post('/mobile_donation.php', {
        donor_name: donorName.trim(),
        donor_phone: phone.trim(),
        amount: amt,
        tx_id: txId.trim(),
      });
      if (data.success) {
        Alert.alert('Thank You!', 'Your donation has been recorded. JazakAllah Khair!');
        setPhone(''); setAmount(''); setTxId('');
        const res = await apiClient.get('/mobile_donation.php');
        if (res.data.success) setHistory(res.data.history ?? []);
      } else {
        Alert.alert('Error', data.error ?? 'Donation failed');
      }
    } catch {
      Alert.alert('Error', 'Network error. Please try again.');
    }
    setLoading(false);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Donate to Searchar</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Hero */}
        <View style={styles.hero}>
          <Ionicons name="heart" size={40} color="#fff" />
          <Text style={styles.heroTitle}>Support Our Mission</Text>
          <Text style={styles.heroSub}>Your donation helps keep communities safe</Text>
        </View>

        {/* How to donate steps */}
        <Card style={styles.howCard}>
          <Text style={styles.sectionTitle}>How to Donate via bKash</Text>
          {[
            'Open your bKash app and tap "Send Money"',
            `Send to: ${receiverNumber}`,
            'Enter your amount and complete the transaction',
            'Copy the Transaction ID (TxID) from bKash',
            'Fill the form below with your details',
          ].map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepBadge}><Text style={styles.stepNum}>{i + 1}</Text></View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}

          <TouchableOpacity
            style={styles.receiverBox}
            onPress={() => Linking.openURL(`tel:${receiverNumber}`)}
          >
            <Ionicons name="logo-usd" size={20} color={Colors.primary} />
            <Text style={styles.receiverLabel}>bKash Number</Text>
            <Text style={styles.receiverNum}>{receiverNumber}</Text>
            <Ionicons name="copy-outline" size={18} color={Colors.primary} />
          </TouchableOpacity>
        </Card>

        {/* Quick amounts */}
        <Text style={styles.fieldLabel}>Quick Amount</Text>
        <View style={styles.quickRow}>
          {QUICK_AMOUNTS.map((q) => (
            <TouchableOpacity
              key={q}
              style={[styles.quickBtn, amount === String(q) && styles.quickBtnActive]}
              onPress={() => setAmount(String(q))}
            >
              <Text style={[styles.quickBtnText, amount === String(q) && styles.quickBtnTextActive]}>৳{q}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Form */}
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Confirm Your Donation</Text>

          <Text style={styles.fieldLabel}>Your Name</Text>
          <TextInput
            style={styles.input}
            value={donorName}
            onChangeText={setDonorName}
            placeholder="Full name"
            placeholderTextColor={Colors.textSecondary}
          />

          <Text style={styles.fieldLabel}>Your bKash Number (Sender)</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="01XXXXXXXXX"
            keyboardType="phone-pad"
            placeholderTextColor={Colors.textSecondary}
          />

          <Text style={styles.fieldLabel}>Amount (৳)</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="Minimum ৳50"
            keyboardType="numeric"
            placeholderTextColor={Colors.textSecondary}
          />

          <Text style={styles.fieldLabel}>Transaction ID (TxID)</Text>
          <TextInput
            style={styles.input}
            value={txId}
            onChangeText={setTxId}
            placeholder="e.g. 8DF3KQ29A1"
            autoCapitalize="characters"
            placeholderTextColor={Colors.textSecondary}
          />

          <TouchableOpacity style={styles.submitBtn} onPress={submit} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <><Ionicons name="heart" size={18} color="#fff" /><Text style={styles.submitText}>Submit Donation</Text></>
            }
          </TouchableOpacity>
        </Card>

        {/* History */}
        {!fetching && history.length > 0 && (
          <Card style={styles.historyCard}>
            <Text style={styles.sectionTitle}>Your Donation History</Text>
            {history.map((d) => (
              <View key={d.donation_id} style={styles.historyRow}>
                <View style={styles.historyIcon}>
                  <Ionicons name="heart" size={18} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyAmount}>৳{parseFloat(d.amount).toLocaleString()}</Text>
                  <Text style={styles.historyTx}>TxID: {d.tx_id}</Text>
                </View>
                <Text style={styles.historyDate}>{new Date(d.date).toLocaleDateString('en-BD')}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  topBar:          { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  topBarTitle:     { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '700', fontSize: 17 },
  hero:            { backgroundColor: Colors.primary, alignItems: 'center', paddingVertical: 28, gap: 6 },
  heroTitle:       { color: '#fff', fontSize: 20, fontWeight: '800' },
  heroSub:         { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  howCard:         { margin: 16 },
  sectionTitle:    { fontWeight: '700', fontSize: 15, color: Colors.text, marginBottom: 12 },
  stepRow:         { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  stepBadge:       { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  stepNum:         { color: '#fff', fontWeight: '700', fontSize: 12 },
  stepText:        { flex: 1, fontSize: 13, color: Colors.text, lineHeight: 20 },
  receiverBox:     { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, backgroundColor: Colors.primary + '12', borderRadius: 10, padding: 14, borderWidth: 1, borderColor: Colors.primary + '30' },
  receiverLabel:   { flex: 1, fontSize: 13, color: Colors.textSecondary },
  receiverNum:     { fontSize: 16, fontWeight: '800', color: Colors.primary },
  fieldLabel:      { fontSize: 13, fontWeight: '600', color: Colors.text, marginHorizontal: 16, marginBottom: 6, marginTop: 4 },
  quickRow:        { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginBottom: 12 },
  quickBtn:        { flex: 1, borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  quickBtnActive:  { backgroundColor: Colors.primary },
  quickBtnText:    { fontWeight: '700', color: Colors.primary, fontSize: 15 },
  quickBtnTextActive: { color: '#fff' },
  formCard:        { margin: 16 },
  formTitle:       { fontWeight: '700', fontSize: 15, color: Colors.text, marginBottom: 14 },
  input:           { borderWidth: 1, borderColor: Colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: Colors.text, backgroundColor: Colors.surface, marginBottom: 12 },
  submitBtn:       { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
  submitText:      { color: '#fff', fontWeight: '700', fontSize: 16 },
  historyCard:     { margin: 16, marginTop: 0 },
  historyRow:      { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  historyIcon:     { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center' },
  historyAmount:   { fontWeight: '700', fontSize: 15, color: Colors.text },
  historyTx:       { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  historyDate:     { fontSize: 12, color: Colors.textSecondary },
});
