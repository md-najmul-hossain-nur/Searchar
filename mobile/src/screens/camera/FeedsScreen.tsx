import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@api/client';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import type { CameraFeed } from '@t/user.types';
import type { ApiResponse } from '@t/api.types';
import Toast from 'react-native-toast-message';

export function FeedsScreen() {
  const navigation  = useNavigation<any>();
  const queryClient = useQueryClient();

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['feeds'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<CameraFeed[]>>('/mobile_camera.php', { params: { action: 'feeds' } });
      return data.data ?? [];
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (feedId: number) =>
      apiClient.post('/mobile_camera.php?action=toggle_feed', { feed_id: feedId }),
    onSuccess: () => {
      Toast.show({ type: 'success', text1: 'Feed status updated' });
      queryClient.invalidateQueries({ queryKey: ['feeds'] });
    },
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>My Camera Feeds</Text>
        <Button
          label="+ Add"
          onPress={() => navigation.navigate(Routes.UploadFeed)}
          size="sm"
          variant="outline"
        />
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => String(item.feed_id)}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.roles.contributor} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedLabel}>{item.feed_label}</Text>
                <Text style={styles.feedLoc}>
                  <Ionicons name="location-outline" size={13} /> {item.camera_location}
                </Text>
              </View>
              <Badge label={item.is_active ? 'Active' : 'Inactive'} variant={item.is_active ? 'success' : 'default'} />
            </View>
            <View style={styles.tags}>
              {item.allow_ai_detection ? <Text style={styles.tag}>AI Detection</Text> : null}
              {item.allow_public_viewing ? <Text style={styles.tag}>Public</Text> : null}
            </View>
            <TouchableOpacity
              style={styles.toggleBtn}
              onPress={() => Alert.alert(
                item.is_active ? 'Deactivate feed?' : 'Activate feed?',
                '',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Confirm', onPress: () => toggleMutation.mutate(item.feed_id) },
                ],
              )}
            >
              <Ionicons
                name={item.is_active ? 'pause-circle-outline' : 'play-circle-outline'}
                size={18}
                color={item.is_active ? Colors.warning : Colors.success}
              />
              <Text style={[styles.toggleText, { color: item.is_active ? Colors.warning : Colors.success }]}>
                {item.is_active ? 'Deactivate' : 'Activate'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="videocam-outline" size={48} color={Colors.textDisabled} />
            <Text style={styles.emptyText}>No camera feeds yet</Text>
            <Button label="Add First Feed" onPress={() => navigation.navigate(Routes.UploadFeed)} style={{ marginTop: 12 }} />
          </View>
        }
        contentContainerStyle={{ padding: 16, gap: 12 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.background },
  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:      { fontSize: 20, fontWeight: '800', color: Colors.text },
  card:       { backgroundColor: Colors.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border },
  cardHead:   { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 10 },
  feedLabel:  { fontWeight: '700', fontSize: 15, color: Colors.text },
  feedLoc:    { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  tags:       { flexDirection: 'row', gap: 8, marginBottom: 10 },
  tag:        { fontSize: 11, backgroundColor: Colors.primary + '15', color: Colors.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, fontWeight: '600' },
  toggleBtn:  { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  toggleText: { fontSize: 13, fontWeight: '600' },
  empty:      { alignItems: 'center', padding: 60, gap: 8 },
  emptyText:  { color: Colors.textSecondary, fontSize: 15 },
});
