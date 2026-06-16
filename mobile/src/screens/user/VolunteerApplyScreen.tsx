import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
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
import Toast from 'react-native-toast-message';

const BENEFITS = [
  { icon: 'shield-checkmark-outline' as const, text: 'Get assigned to real rescue and safety missions' },
  { icon: 'trophy-outline'           as const, text: 'Earn XP, rank up and unlock certificates' },
  { icon: 'notifications-outline'   as const, text: 'Receive priority alerts for nearby incidents' },
  { icon: 'star-outline'             as const, text: 'Earn Bronze → Silver → Gold → Platinum rank' },
];

const RANKS = [
  { label: 'Bronze Volunteer',    xp: 0,   color: '#CD7F32' },
  { label: 'Silver Responder',    xp: 50,  color: '#9E9E9E' },
  { label: 'Gold Responder',      xp: 150, color: '#FDD835' },
  { label: 'Platinum Responder',  xp: 350, color: '#B0BEC5' },
];

export function VolunteerApplyScreen() {
  const navigation  = useNavigation<any>();
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['volunteer-apply-status'],
    queryFn: async () => {
      const { data } = await apiClient.get('/mobile_volunteer_apply.php');
      return data as { status: string; application: object | null; has_combo: boolean };
    },
  });

  const mutation = useMutation({
    mutationFn: () => apiClient.post('/mobile_volunteer_apply.php', { note }),
    onSuccess: () => {
      Toast.show({ type: 'success', text1: 'Application submitted!', text2: 'Admin will review shortly.' });
      queryClient.invalidateQueries({ queryKey: ['volunteer-apply-status'] });
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  const status = data?.status ?? 'not_applied';

  const statusConfig: Record<string, { label: string; color: string; variant: 'success'|'warning'|'error'|'info'|'default'; desc: string }> = {
    not_applied: { label: 'Not Applied Yet',    color: Colors.textSecondary, variant: 'default', desc: 'Apply now to start your volunteer journey.' },
    pending:     { label: 'Pending Review',     color: Colors.warning,       variant: 'warning', desc: 'Your application is under admin review. Please wait.' },
    approved:    { label: 'Active Volunteer',   color: Colors.success,       variant: 'success', desc: 'You are an approved volunteer! Check your missions.' },
    rejected:    { label: 'Rejected — Reapply', color: Colors.error,         variant: 'error',   desc: 'Your application was rejected. You can apply again.' },
  };
  const sc = statusConfig[status] ?? statusConfig.not_applied;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Become a Volunteer</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Status card */}
        <Card style={styles.statusCard} padding={16}>
          <View style={styles.statusRow}>
            <Badge label={sc.label} variant={sc.variant} />
          </View>
          <Text style={styles.statusDesc}>{sc.desc}</Text>
        </Card>

        {/* Hero */}
        <Card style={styles.heroCard} padding={20}>
          <Ionicons name="people-outline" size={40} color={Colors.roles.volunteer} />
          <Text style={styles.heroTitle}>Join the Searchar Volunteer Network</Text>
          <Text style={styles.heroSubtitle}>
            Help your community by responding to real-world safety missions, assisting missing person searches, and keeping your neighborhood safe.
          </Text>
        </Card>

        {/* Benefits */}
        <Text style={styles.sectionTitle}>What You Get</Text>
        <Card>
          {BENEFITS.map((b, i) => (
            <View key={i} style={[styles.benefitRow, i > 0 && { borderTopWidth: 1, borderTopColor: Colors.divider }]}>
              <View style={styles.benefitIcon}>
                <Ionicons name={b.icon} size={18} color={Colors.roles.volunteer} />
              </View>
              <Text style={styles.benefitText}>{b.text}</Text>
            </View>
          ))}
        </Card>

        {/* Rank system */}
        <Text style={styles.sectionTitle}>Rank Progression</Text>
        <View style={styles.ranksRow}>
          {RANKS.map((r) => (
            <Card key={r.label} style={styles.rankCard} padding={10}>
              <View style={[styles.rankBadge, { backgroundColor: r.color + '25', borderColor: r.color }]}>
                <Ionicons name="ribbon" size={20} color={r.color} />
              </View>
              <Text style={[styles.rankName, { color: r.color }]}>{r.label.split(' ')[0]}</Text>
              <Text style={styles.rankXp}>{r.xp}+ XP</Text>
            </Card>
          ))}
        </View>

        {/* XP rules */}
        <Card style={styles.xpCard} padding={14}>
          <Text style={styles.xpTitle}>How to Earn XP</Text>
          {[
            ['Accept a mission',    '+10 XP'],
            ['Complete a mission',  '+20 XP'],
            ['Auto-close by police','+2 XP' ],
          ].map(([act, xp]) => (
            <View key={act} style={styles.xpRow}>
              <Text style={styles.xpAction}>{act}</Text>
              <Text style={styles.xpPoints}>{xp}</Text>
            </View>
          ))}
        </Card>

        {/* Application form — only show if not pending/approved */}
        {(status === 'not_applied' || status === 'rejected') && (
          <>
            <Text style={styles.sectionTitle}>Your Application</Text>
            <Input
              label="Optional Note"
              value={note}
              onChangeText={setNote}
              placeholder="Tell us why you want to volunteer (optional)..."
              multiline
            />
            <Button
              label="Submit Application"
              onPress={() => mutation.mutate()}
              loading={mutation.isPending}
              fullWidth
              size="lg"
              style={{ backgroundColor: Colors.roles.volunteer }}
            />
          </>
        )}

        {status === 'approved' && (
          <Button
            label="View My Missions"
            onPress={() => navigation.navigate('Missions')}
            fullWidth
            size="lg"
            style={{ backgroundColor: Colors.roles.volunteer }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.roles.volunteer, padding: 16, paddingTop: 20 },
  backBtn:      { width: 40, height: 40, justifyContent: 'center' },
  title:        { fontSize: 18, fontWeight: '800', color: '#fff' },
  body:         { padding: 16, gap: 14 },
  statusCard:   { borderLeftWidth: 4, borderLeftColor: Colors.primary },
  statusRow:    { marginBottom: 6 },
  statusDesc:   { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  heroCard:     { alignItems: 'center', gap: 10, backgroundColor: Colors.roles.volunteer + '08' },
  heroTitle:    { fontSize: 17, fontWeight: '800', color: Colors.text, textAlign: 'center' },
  heroSubtitle: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  benefitRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  benefitIcon:  { width: 34, height: 34, borderRadius: 10, backgroundColor: Colors.roles.volunteer + '15', alignItems: 'center', justifyContent: 'center' },
  benefitText:  { flex: 1, fontSize: 13, color: Colors.text, lineHeight: 18 },
  ranksRow:     { flexDirection: 'row', gap: 8 },
  rankCard:     { flex: 1, alignItems: 'center', gap: 4 },
  rankBadge:    { width: 40, height: 40, borderRadius: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  rankName:     { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  rankXp:       { fontSize: 10, color: Colors.textSecondary },
  xpCard:       { borderLeftWidth: 3, borderLeftColor: Colors.roles.volunteer },
  xpTitle:      { fontSize: 13, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  xpRow:        { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  xpAction:     { fontSize: 13, color: Colors.textSecondary },
  xpPoints:     { fontSize: 13, fontWeight: '700', color: Colors.roles.volunteer },
});
