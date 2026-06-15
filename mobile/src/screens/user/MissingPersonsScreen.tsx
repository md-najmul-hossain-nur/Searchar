import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, Image,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { missingApi } from '@api/missing.api';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Badge } from '@components/ui/Badge';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import { formatDate } from '@utils/formatters';
import type { MissingPerson } from '@t/user.types';

export function MissingPersonsScreen() {
  const navigation = useNavigation<any>();
  const [status, setStatus] = useState<'active' | 'found'>('active');

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['missing', status],
    queryFn: () => missingApi.list(1, status),
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Missing Persons</Text>
        <TouchableOpacity
          style={styles.reportBtn}
          onPress={() => navigation.navigate(Routes.ReportMissing)}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.reportBtnText}>Report</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        {(['active', 'found'] as const).map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.tab, status === s && styles.tabActive]}
            onPress={() => setStatus(s)}
          >
            <Text style={[styles.tabText, status === s && styles.tabTextActive]}>
              {s === 'active' ? 'Active Cases' : 'Found'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <LoadingSpinner fullScreen message="Loading cases..." />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.report_id)}
          renderItem={({ item }) => <MissingCard person={item} />}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No {status} cases found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

function MissingCard({ person }: { person: MissingPerson }) {
  return (
    <View style={styles.card}>
      {person.photo_url ? (
        <Image source={{ uri: person.photo_url }} style={styles.photo} />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <Ionicons name="person" size={36} color={Colors.textSecondary} />
        </View>
      )}
      <View style={styles.cardInfo}>
        <Text style={styles.cardName}>{person.full_name}</Text>
        <Text style={styles.cardDetail}>
          {person.gender}{person.age ? `, ${person.age} yrs` : ''}
        </Text>
        <Text style={styles.cardLocation} numberOfLines={1}>
          <Ionicons name="location-outline" size={12} /> {person.last_seen_location}
        </Text>
        {person.last_seen_date && (
          <Text style={styles.cardDate}>Last seen: {formatDate(person.last_seen_date)}</Text>
        )}
        <Badge
          label={person.status}
          variant={person.status === 'active' ? 'error' : 'success'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  header:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:           { fontSize: 20, fontWeight: '800', color: Colors.text },
  reportBtn:       { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, gap: 4 },
  reportBtnText:   { color: '#fff', fontWeight: '700', fontSize: 13 },
  tabs:            { flexDirection: 'row', backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab:             { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive:       { borderBottomWidth: 3, borderBottomColor: Colors.primary },
  tabText:         { color: Colors.textSecondary, fontWeight: '600' },
  tabTextActive:   { color: Colors.primary },
  card:            { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  photo:           { width: 90, height: 110 },
  photoPlaceholder:{ backgroundColor: Colors.divider, alignItems: 'center', justifyContent: 'center' },
  cardInfo:        { flex: 1, padding: 12, gap: 4 },
  cardName:        { fontWeight: '700', fontSize: 15, color: Colors.text },
  cardDetail:      { fontSize: 13, color: Colors.textSecondary },
  cardLocation:    { fontSize: 12, color: Colors.textSecondary },
  cardDate:        { fontSize: 12, color: Colors.textSecondary },
  empty:           { alignItems: 'center', padding: 48 },
  emptyText:       { color: Colors.textSecondary, fontSize: 15 },
});
