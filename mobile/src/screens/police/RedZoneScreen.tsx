import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@api/client';
import { Badge } from '@components/ui/Badge';
import { Card } from '@components/ui/Card';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import { formatRelativeTime } from '@utils/formatters';

interface RedZoneIncident {
  crime_id: number;
  case_ref: string;
  report_type: string;
  severity: string;
  landmark: string | null;
  description: string;
  submitted_at: string;
  status: string;
}

const severityVariant: Record<string, 'error'|'warning'|'info'|'default'> = {
  critical: 'error', high: 'error', medium: 'warning', low: 'info',
};
const severityColor: Record<string, string> = {
  critical: Colors.error, high: '#e65100', medium: Colors.warning, low: Colors.info,
};

export function RedZoneScreen() {
  const navigation = useNavigation<any>();
  const [hours, setHours] = useState(48);

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['redzone', hours],
    queryFn: async () => {
      const { data } = await apiClient.get('/mobile_redzone.php', { params: { hours, limit: 30 } });
      return (data.data ?? []) as RedZoneIncident[];
    },
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Red Zone Alerts</Text>
          <Text style={styles.subtitle}>{data.length} active incidents</Text>
        </View>
        <TouchableOpacity style={styles.mapBtn} onPress={() => navigation.navigate(Routes.NearbyServices)}>
          <Ionicons name="map-outline" size={20} color="#fff" />
          <Text style={styles.mapBtnText}>Map</Text>
        </TouchableOpacity>
      </View>

      {/* Time filter */}
      <View style={styles.filterRow}>
        {[24, 48, 72].map((h) => (
          <TouchableOpacity
            key={h}
            style={[styles.filterChip, hours === h && styles.filterChipActive]}
            onPress={() => setHours(h)}
          >
            <Text style={[styles.filterText, hours === h && styles.filterTextActive]}>Last {h}h</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => String(item.crime_id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.error} />}
        renderItem={({ item }) => (
          <Card style={[styles.card, { borderLeftColor: severityColor[item.severity] ?? Colors.warning, borderLeftWidth: 4 }]} padding={14}>
            <View style={styles.cardHead}>
              <View style={styles.caseRefWrap}>
                <Ionicons name="warning-outline" size={14} color={severityColor[item.severity] ?? Colors.warning} />
                <Text style={styles.caseRef}>{item.case_ref}</Text>
              </View>
              <Badge label={item.severity?.toUpperCase() ?? 'N/A'} variant={severityVariant[item.severity] ?? 'default'} />
            </View>
            <Text style={styles.type}>{item.report_type}</Text>
            <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
            {item.landmark && (
              <TouchableOpacity
                style={styles.locationRow}
                onPress={() => Linking.openURL(`https://www.google.com/maps/search/${encodeURIComponent(item.landmark!)}`)}
              >
                <Ionicons name="location-outline" size={13} color={Colors.primary} />
                <Text style={[styles.location, { color: Colors.primary }]}>{item.landmark}</Text>
                <Ionicons name="open-outline" size={12} color={Colors.primary} />
              </TouchableOpacity>
            )}
            <Text style={styles.time}>{formatRelativeTime(item.submitted_at)}</Text>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="shield-checkmark-outline" size={52} color={Colors.success} />
            <Text style={styles.emptyTitle}>All Clear!</Text>
            <Text style={styles.emptyText}>No active red zone incidents in the last {hours} hours.</Text>
          </View>
        }
        contentContainerStyle={{ padding: 14, gap: 10 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  header:          { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.error, padding: 16, paddingTop: 20 },
  backBtn:         { width: 40, height: 40, justifyContent: 'center' },
  mapBtn:          { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  mapBtnText:      { color: '#fff', fontWeight: '700', fontSize: 13 },
  title:           { fontSize: 18, fontWeight: '800', color: '#fff' },
  subtitle:        { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  filterRow:       { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  filterChip:      { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  filterChipActive:{ backgroundColor: Colors.error, borderColor: Colors.error },
  filterText:      { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  filterTextActive:{ color: '#fff' },
  card:            { backgroundColor: Colors.surface, borderRadius: 12 },
  cardHead:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  caseRefWrap:     { flexDirection: 'row', alignItems: 'center', gap: 4 },
  caseRef:         { fontWeight: '800', fontSize: 13, color: Colors.text },
  type:            { fontSize: 12, color: Colors.textSecondary, marginBottom: 4 },
  desc:            { fontSize: 13, color: Colors.text, lineHeight: 18, marginBottom: 6 },
  locationRow:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  location:        { fontSize: 12, color: Colors.textSecondary },
  time:            { fontSize: 11, color: Colors.textDisabled },
  empty:           { alignItems: 'center', padding: 60, gap: 10 },
  emptyTitle:      { fontSize: 18, fontWeight: '800', color: Colors.success },
  emptyText:       { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
});
