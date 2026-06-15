import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { volunteerApi } from '@api/volunteer.api';
import { Badge } from '@components/ui/Badge';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import { formatRelativeTime } from '@utils/formatters';
import type { Mission } from '@t/user.types';
import Toast from 'react-native-toast-message';

const statusVariant: Record<string, 'success'|'warning'|'error'|'info'|'default'> = {
  assigned:        'info',
  accepted:        'success',
  declined:        'error',
  proof_submitted: 'warning',
  completed:       'success',
};

export function MissionsScreen() {
  const navigation  = useNavigation<any>();
  const queryClient = useQueryClient();

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['missions'],
    queryFn:  volunteerApi.missions,
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, r }: { id: number; r: 'accepted'|'declined' }) => volunteerApi.respond(id, r),
    onSuccess: () => {
      Toast.show({ type: 'success', text1: 'Response saved' });
      queryClient.invalidateQueries({ queryKey: ['missions'] });
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  function onRespond(id: number, response: 'accepted'|'declined') {
    Alert.alert(
      response === 'accepted' ? 'Accept Mission?' : 'Decline Mission?',
      '',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => respondMutation.mutate({ id, r: response }) },
      ],
    );
  }

  if (isLoading) return <LoadingSpinner fullScreen message="Loading missions..." />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>My Missions</Text>
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.mission_id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.roles.volunteer} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.missionTitle} numberOfLines={2}>{item.mission_title}</Text>
              <Badge label={item.status} variant={statusVariant[item.status] ?? 'default'} />
            </View>
            <Text style={styles.missionDetails} numberOfLines={3}>{item.mission_details}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{item.mission_location}</Text>
            </View>
            <Text style={styles.time}>{formatRelativeTime(item.assigned_at)}</Text>

            {item.response_status === null && item.status === 'assigned' && (
              <View style={styles.actions}>
                <TouchableOpacity style={[styles.btn, styles.btnAccept]} onPress={() => onRespond(item.mission_id, 'accepted')}>
                  <Text style={styles.btnText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.btnDecline]} onPress={() => onRespond(item.mission_id, 'declined')}>
                  <Text style={[styles.btnText, { color: Colors.error }]}>Decline</Text>
                </TouchableOpacity>
              </View>
            )}

            {item.status === 'accepted' && !item.proof_file && (
              <TouchableOpacity
                style={styles.proofBtn}
                onPress={() => navigation.navigate(Routes.SubmitProof, { missionId: item.mission_id })}
              >
                <Ionicons name="camera-outline" size={16} color="#fff" />
                <Text style={styles.proofBtnText}>Submit Proof</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="clipboard-outline" size={48} color={Colors.textDisabled} />
            <Text style={styles.emptyText}>No missions assigned yet</Text>
          </View>
        }
        contentContainerStyle={{ padding: 16, gap: 12 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: Colors.background },
  header:        { backgroundColor: Colors.surface, padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:         { fontSize: 20, fontWeight: '800', color: Colors.text },
  card:          { backgroundColor: Colors.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border },
  cardHead:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
  missionTitle:  { flex: 1, fontWeight: '700', fontSize: 15, color: Colors.text },
  missionDetails:{ fontSize: 13, color: Colors.textSecondary, lineHeight: 18, marginBottom: 8 },
  metaRow:       { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  metaText:      { fontSize: 12, color: Colors.textSecondary },
  time:          { fontSize: 11, color: Colors.textDisabled },
  actions:       { flexDirection: 'row', gap: 10, marginTop: 12 },
  btn:           { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1.5 },
  btnAccept:     { backgroundColor: Colors.roles.volunteer + '20', borderColor: Colors.roles.volunteer },
  btnDecline:    { backgroundColor: Colors.error + '10', borderColor: Colors.error },
  btnText:       { fontWeight: '700', fontSize: 14, color: Colors.roles.volunteer },
  proofBtn:      { flexDirection: 'row', gap: 6, marginTop: 12, backgroundColor: Colors.primary, borderRadius: 8, paddingVertical: 10, justifyContent: 'center', alignItems: 'center' },
  proofBtnText:  { color: '#fff', fontWeight: '700', fontSize: 14 },
  empty:         { alignItems: 'center', padding: 60, gap: 12 },
  emptyText:     { color: Colors.textSecondary, fontSize: 15 },
});
