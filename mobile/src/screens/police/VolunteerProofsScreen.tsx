import React from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@api/client';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { formatRelativeTime } from '@utils/formatters';
import Toast from 'react-native-toast-message';

interface Proof {
  mission_id: number;
  mission_title: string;
  case_ref: string | null;
  proof_file: string | null;
  proof_url: string | null;
  proof_submitted_at: string;
  volunteer_name: string;
  status: string;
}

export function VolunteerProofsScreen() {
  const navigation  = useNavigation<any>();
  const queryClient = useQueryClient();

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['volunteer-proofs'],
    queryFn: async () => {
      const { data } = await apiClient.get('/mobile_volunteer_proofs.php');
      return (data.data ?? []) as Proof[];
    },
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'accept'|'reject' }) =>
      apiClient.post('/mobile_volunteer_proofs.php', { mission_id: id, action }),
    onSuccess: (_, vars) => {
      Toast.show({ type: 'success', text1: vars.action === 'accept' ? 'Case closed & mission completed!' : 'Proof rejected' });
      queryClient.invalidateQueries({ queryKey: ['volunteer-proofs'] });
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  function onAction(id: number, action: 'accept'|'reject', title: string) {
    Alert.alert(
      action === 'accept' ? 'Accept & Close Case' : 'Reject Proof',
      action === 'accept'
        ? `This will mark mission "${title}" as completed and close the related case.`
        : `This will reject the submitted proof for "${title}". Volunteer will need to resubmit.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: action === 'accept' ? 'Accept' : 'Reject', style: action === 'accept' ? 'default' : 'destructive',
          onPress: () => actionMutation.mutate({ id, action }) },
      ],
    );
  }

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Ionicons name="arrow-back" size={22} color="#fff" onPress={() => navigation.goBack()} style={{ marginRight: 12 }} />
        <View>
          <Text style={styles.title}>Volunteer Mission Proofs</Text>
          <Text style={styles.subtitle}>{data.length} awaiting review</Text>
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => String(item.mission_id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.roles.policeman} />}
        renderItem={({ item }) => (
          <Card style={styles.card} padding={16}>
            <Text style={styles.missionTitle} numberOfLines={2}>{item.mission_title}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="person-outline" size={13} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{item.volunteer_name}</Text>
              {item.case_ref && (
                <>
                  <Text style={styles.dot}>·</Text>
                  <Ionicons name="document-text-outline" size={13} color={Colors.textSecondary} />
                  <Text style={styles.metaText}>{item.case_ref}</Text>
                </>
              )}
            </View>
            <Text style={styles.time}>Submitted {formatRelativeTime(item.proof_submitted_at)}</Text>

            {item.proof_url && (
              <Button
                label="View Proof File"
                onPress={() => Linking.openURL(item.proof_url!)}
                variant="outline"
                size="sm"
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
              />
            )}

            <View style={styles.actions}>
              <Button
                label="Accept & Close"
                onPress={() => onAction(item.mission_id, 'accept', item.mission_title)}
                loading={actionMutation.isPending}
                style={{ flex: 1, backgroundColor: Colors.success }}
                size="sm"
              />
              <Button
                label="Reject"
                onPress={() => onAction(item.mission_id, 'reject', item.mission_title)}
                loading={actionMutation.isPending}
                variant="danger"
                style={{ flex: 1 }}
                size="sm"
              />
            </View>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkmark-done-circle-outline" size={52} color={Colors.success} />
            <Text style={styles.emptyText}>No pending proofs to review</Text>
          </View>
        }
        contentContainerStyle={{ padding: 14, gap: 10 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.roles.policeman, padding: 16, paddingTop: 20 },
  title:        { fontSize: 17, fontWeight: '800', color: '#fff' },
  subtitle:     { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  card:         { backgroundColor: Colors.surface, borderRadius: 14, borderWidth: 1, borderColor: Colors.border },
  missionTitle: { fontWeight: '700', fontSize: 15, color: Colors.text, marginBottom: 8 },
  metaRow:      { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  metaText:     { fontSize: 12, color: Colors.textSecondary },
  dot:          { color: Colors.textDisabled, marginHorizontal: 2 },
  time:         { fontSize: 11, color: Colors.textDisabled, marginBottom: 4 },
  actions:      { flexDirection: 'row', gap: 10, marginTop: 12 },
  empty:        { alignItems: 'center', padding: 60, gap: 10 },
  emptyText:    { color: Colors.textSecondary, fontSize: 15 },
});
