import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@api/client';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { formatRelativeTime } from '@utils/formatters';
import type { CrimeCase } from '@t/user.types';
import type { ApiResponse } from '@t/api.types';
import Toast from 'react-native-toast-message';

const statusVariant: Record<string, 'success'|'warning'|'error'|'info'|'default'> = {
  open:     'error',
  active:   'warning',
  resolved: 'success',
  closed:   'default',
};

export function CasesScreen() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['cases', status],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<CrimeCase[]>>('/mobile_police.php', {
        params: { action: 'cases', status: status || undefined },
      });
      return data.data ?? [];
    },
  });

  const resolveMutation = useMutation({
    mutationFn: (caseRef: string) =>
      apiClient.post('/mobile_police.php?action=resolve_case', { case_ref: caseRef }),
    onSuccess: () => {
      Toast.show({ type: 'success', text1: 'Case closed' });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Crime Cases</Text>
      </View>

      <View style={styles.filterRow}>
        {(['', 'open', 'active', 'closed'] as const).map((s) => (
          <View key={s || 'all'}>
            <Button
              label={s || 'All'}
              onPress={() => setStatus(s)}
              variant={status === s ? 'primary' : 'ghost'}
              size="sm"
            />
          </View>
        ))}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => String(item.crime_id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.roles.policeman} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.caseRef}>{item.case_ref}</Text>
              <Badge label={item.status} variant={statusVariant[item.status] ?? 'default'} />
            </View>
            <Text style={styles.type}>{item.report_type} · Severity: {item.severity}</Text>
            <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
            <Text style={styles.time}>{formatRelativeTime(item.submitted_at)}</Text>
            {item.status !== 'closed' && item.status !== 'resolved' && (
              <Button
                label="Close Case"
                onPress={() => Alert.alert('Close Case?', `Mark case ${item.case_ref} as closed?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Close', onPress: () => resolveMutation.mutate(item.case_ref) },
                ])}
                variant="outline"
                size="sm"
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
              />
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No cases found</Text>
          </View>
        }
        contentContainerStyle={{ padding: 16, gap: 12 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: Colors.background },
  header:    { backgroundColor: Colors.surface, padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:     { fontSize: 20, fontWeight: '800', color: Colors.text },
  filterRow: { flexDirection: 'row', padding: 8, gap: 4, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  card:      { backgroundColor: Colors.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border },
  cardHead:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  caseRef:   { fontWeight: '800', fontSize: 14, color: Colors.primary },
  type:      { fontSize: 13, color: Colors.textSecondary, marginBottom: 6 },
  desc:      { fontSize: 13, color: Colors.text, lineHeight: 18 },
  time:      { fontSize: 11, color: Colors.textDisabled, marginTop: 6 },
  empty:     { alignItems: 'center', padding: 48 },
  emptyText: { color: Colors.textSecondary },
});
