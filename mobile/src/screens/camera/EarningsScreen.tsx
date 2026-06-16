import React from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@api/client';
import { Card } from '@components/ui/Card';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import type { ApiResponse } from '@t/api.types';

interface EarningsData {
  total_hours: number;
  total_feeds: number;
}

const RATE_PER_HOUR = 5; // BDT per hour (can be configured)

export function EarningsScreen() {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['camera-earnings'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<EarningsData>>('/mobile_camera.php', {
        params: { action: 'earnings' },
      });
      return data.data ?? { total_hours: 0, total_feeds: 0 };
    },
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  const totalHours    = data?.total_hours  ?? 0;
  const totalFeeds    = data?.total_feeds  ?? 0;
  const estimatedEarn = (totalHours * RATE_PER_HOUR).toFixed(2);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Earnings</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.roles.contributor} />}
      >
        {/* Hero earnings card */}
        <Card style={styles.heroCard} padding={24}>
          <Ionicons name="cash-outline" size={40} color={Colors.roles.contributor} />
          <Text style={styles.heroLabel}>Estimated Earnings</Text>
          <Text style={styles.heroAmount}>৳ {estimatedEarn}</Text>
          <Text style={styles.heroPeriod}>Lifetime total</Text>
        </Card>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard} padding={16}>
            <Ionicons name="videocam-outline" size={28} color={Colors.roles.contributor} />
            <Text style={styles.statVal}>{totalFeeds}</Text>
            <Text style={styles.statLabel}>Camera Feeds</Text>
          </Card>
          <Card style={styles.statCard} padding={16}>
            <Ionicons name="time-outline" size={28} color={Colors.roles.contributor} />
            <Text style={styles.statVal}>{totalHours}h</Text>
            <Text style={styles.statLabel}>Hours Recorded</Text>
          </Card>
        </View>

        {/* Breakdown */}
        <Text style={styles.sectionTitle}>Earnings Breakdown</Text>
        <Card>
          {[
            { label: 'Total Feeds Registered', value: `${totalFeeds} feeds`,  icon: 'videocam-outline'  as const },
            { label: 'Total Recording Time',   value: `${totalHours} hours`, icon: 'time-outline'      as const },
            { label: 'Rate per Hour',          value: `৳ ${RATE_PER_HOUR}`,  icon: 'pricetag-outline'  as const },
            { label: 'Estimated Earnings',     value: `৳ ${estimatedEarn}`,  icon: 'wallet-outline'    as const },
          ].map((row, i) => (
            <View key={row.label} style={[styles.breakdownRow, i > 0 && styles.rowBorder]}>
              <View style={styles.breakdownIcon}>
                <Ionicons name={row.icon} size={18} color={Colors.roles.contributor} />
              </View>
              <Text style={styles.breakdownLabel}>{row.label}</Text>
              <Text style={styles.breakdownVal}>{row.value}</Text>
            </View>
          ))}
        </Card>

        {/* Info note */}
        <Card style={styles.noteCard} padding={14}>
          <View style={styles.noteRow}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.info} />
            <Text style={styles.noteText}>
              Earnings are calculated based on total recorded hours × rate. Actual payout may differ based on admin review.
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: Colors.background },
  header:        { backgroundColor: Colors.surface, padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:         { fontSize: 20, fontWeight: '800', color: Colors.text },
  body:          { padding: 16, gap: 12 },
  heroCard:      { alignItems: 'center', gap: 4, backgroundColor: Colors.roles.contributor + '10', borderWidth: 1, borderColor: Colors.roles.contributor + '30' },
  heroLabel:     { fontSize: 13, color: Colors.textSecondary, marginTop: 8 },
  heroAmount:    { fontSize: 40, fontWeight: '900', color: Colors.roles.contributor },
  heroPeriod:    { fontSize: 12, color: Colors.textDisabled },
  statsRow:      { flexDirection: 'row', gap: 12 },
  statCard:      { flex: 1, alignItems: 'center', gap: 6 },
  statVal:       { fontSize: 26, fontWeight: '900', color: Colors.roles.contributor },
  statLabel:     { fontSize: 11, color: Colors.textSecondary, textAlign: 'center' },
  sectionTitle:  { fontSize: 15, fontWeight: '700', color: Colors.text, marginTop: 4 },
  breakdownRow:  { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  rowBorder:     { borderTopWidth: 1, borderTopColor: Colors.divider },
  breakdownIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.roles.contributor + '15', alignItems: 'center', justifyContent: 'center' },
  breakdownLabel:{ flex: 1, fontSize: 13, color: Colors.textSecondary },
  breakdownVal:  { fontSize: 14, fontWeight: '700', color: Colors.text },
  noteCard:      { borderLeftWidth: 3, borderLeftColor: Colors.info },
  noteRow:       { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  noteText:      { flex: 1, fontSize: 12, color: Colors.textSecondary, lineHeight: 18 },
});
