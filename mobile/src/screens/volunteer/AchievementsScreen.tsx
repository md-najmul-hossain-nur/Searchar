import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { volunteerApi } from '@api/volunteer.api';
import { Card } from '@components/ui/Card';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';

const badges = [
  { icon: 'star-outline'       as const, label: 'First Mission',     desc: 'Complete your first mission', threshold: 1 },
  { icon: 'ribbon-outline'     as const, label: 'Mission Expert',    desc: 'Complete 5 missions',         threshold: 5 },
  { icon: 'trophy-outline'     as const, label: 'Mission Champion',  desc: 'Complete 10 missions',        threshold: 10 },
  { icon: 'medal-outline'      as const, label: 'Hero Volunteer',    desc: 'Complete 25 missions',        threshold: 25 },
];

export function AchievementsScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ['achievements'],
    queryFn:  volunteerApi.achievements,
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  const completed = data?.completed ?? 0;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Achievements</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        {/* Stats summary */}
        <Card style={styles.summary} padding={20}>
          <View style={styles.summaryRow}>
            {[
              { label: 'Total',     value: data?.total     ?? 0, icon: 'clipboard'    as const },
              { label: 'Done',      value: data?.completed ?? 0, icon: 'checkmark-circle' as const },
              { label: 'Active',    value: data?.pending   ?? 0, icon: 'time'         as const },
            ].map((s) => (
              <View key={s.label} style={styles.summaryItem}>
                <Ionicons name={s.icon} size={24} color={Colors.primary} />
                <Text style={styles.summaryVal}>{s.value}</Text>
                <Text style={styles.summaryLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Badges</Text>
        {badges.map((b) => {
          const earned = completed >= b.threshold;
          return (
            <Card key={b.label} style={[styles.badgeCard, !earned && styles.badgeLocked]}>
              <View style={[styles.badgeIcon, { backgroundColor: earned ? Colors.primary + '20' : Colors.divider }]}>
                <Ionicons name={b.icon} size={28} color={earned ? Colors.primary : Colors.textDisabled} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.badgeName, !earned && { color: Colors.textDisabled }]}>{b.label}</Text>
                <Text style={styles.badgeDesc}>{b.desc}</Text>
              </View>
              {earned && <Ionicons name="checkmark-circle" size={22} color={Colors.success} />}
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  header:       { backgroundColor: Colors.surface, padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:        { fontSize: 20, fontWeight: '800', color: Colors.text },
  summary:      { },
  summaryRow:   { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem:  { alignItems: 'center', gap: 4 },
  summaryVal:   { fontSize: 24, fontWeight: '900', color: Colors.primary },
  summaryLabel: { fontSize: 12, color: Colors.textSecondary },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  badgeCard:    { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badgeLocked:  { opacity: 0.5 },
  badgeIcon:    { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badgeName:    { fontWeight: '700', fontSize: 14, color: Colors.text },
  badgeDesc:    { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
