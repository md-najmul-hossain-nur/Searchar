import React, { useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { notificationsApi } from '@api/notifications.api';
import { useAppStore } from '@store/app.store';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { formatRelativeTime } from '@utils/formatters';
import type { Notification } from '@t/user.types';

const levelIcon: Record<string, keyof typeof Ionicons.glyphMap> = {
  info:    'information-circle',
  success: 'checkmark-circle',
  warning: 'warning',
  urgent:  'alert-circle',
  error:   'close-circle',
};
const levelColor: Record<string, string> = {
  info:    Colors.info,
  success: Colors.success,
  warning: Colors.warning,
  urgent:  Colors.error,
  error:   Colors.error,
};

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const { setUnreadNotifications } = useAppStore();

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
  });

  const markAllMutation = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => {
      setUnreadNotifications(0);
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <TouchableOpacity onPress={() => markAllMutation.mutate()}>
          <Text style={styles.markAll}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <LoadingSpinner fullScreen />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.notification_id)}
          renderItem={({ item }) => <NotifItem item={item} />}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="notifications-off-outline" size={48} color={Colors.textDisabled} />
              <Text style={styles.emptyText}>No notifications yet</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </SafeAreaView>
  );
}

function NotifItem({ item }: { item: Notification }) {
  const iconName  = levelIcon[item.level] ?? 'notifications';
  const iconColor = levelColor[item.level] ?? Colors.primary;

  return (
    <View style={[styles.item, !item.is_read && styles.itemUnread]}>
      <View style={[styles.iconWrap, { backgroundColor: iconColor + '20' }]}>
        <Ionicons name={iconName} size={22} color={iconColor} />
      </View>
      <View style={styles.itemBody}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemMsg}>{item.message}</Text>
        <Text style={styles.itemTime}>{formatRelativeTime(item.created_at)}</Text>
      </View>
      {!item.is_read && <View style={styles.dot} />}
    </View>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.background },
  header:     { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: 12 },
  title:      { flex: 1, fontSize: 18, fontWeight: '800', color: Colors.text },
  markAll:    { color: Colors.primary, fontSize: 13, fontWeight: '600' },
  item:       { flexDirection: 'row', alignItems: 'flex-start', padding: 16, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider, gap: 12 },
  itemUnread: { backgroundColor: Colors.primary + '08' },
  iconWrap:   { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  itemBody:   { flex: 1 },
  itemTitle:  { fontWeight: '700', fontSize: 14, color: Colors.text, marginBottom: 3 },
  itemMsg:    { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  itemTime:   { fontSize: 11, color: Colors.textDisabled, marginTop: 4 },
  dot:        { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginTop: 6 },
  empty:      { alignItems: 'center', padding: 60, gap: 12 },
  emptyText:  { color: Colors.textSecondary, fontSize: 15 },
});
