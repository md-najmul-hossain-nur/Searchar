import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/auth.store';
import { volunteerApi } from '@api/volunteer.api';
import { notificationsApi } from '@api/notifications.api';
import { Card } from '@components/ui/Card';
import { Avatar } from '@components/ui/Avatar';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

export function VolunteerHomeScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();

  const [stats, setStats]       = useState({ total: 0, completed: 0, pending: 0 });
  const [unread, setUnread]     = useState(0);
  const [refreshing, setRefresh]= useState(false);

  async function load() {
    const [s, u] = await Promise.all([
      volunteerApi.achievements().catch(() => ({ total: 0, completed: 0, pending: 0 })),
      notificationsApi.unreadCount().catch(() => 0),
    ]);
    setStats(s); setUnread(u);
  }

  useEffect(() => { load(); }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefresh(true); await load(); setRefresh(false); }} tintColor="#fff" />}
      >
        <View style={styles.header}>
          <Avatar uri={user?.profile_photo} name={user?.full_name} role="volunteer" size={52} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.hello}>Hello, {user?.full_name?.split(' ')[0]}</Text>
            <Text style={styles.role}>Volunteer</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate(Routes.Notifications)}>
            <Ionicons name="notifications" size={24} color="#fff" />
            {unread > 0 && <View style={styles.badge}><Text style={styles.badgeTxt}>{unread}</Text></View>}
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Total Missions', value: stats.total, color: Colors.primary },
            { label: 'Completed',      value: stats.completed, color: Colors.success },
            { label: 'In Progress',    value: stats.pending,   color: Colors.warning },
          ].map((s) => (
            <Card key={s.label} style={[styles.statCard, { borderTopColor: s.color, borderTopWidth: 3 }]} padding={12}>
              <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Quick links */}
        <Card style={styles.quickCard}>
          {[
            { icon: 'clipboard-outline'    as const, label: 'My Missions',      route: Routes.Missions       },
            { icon: 'trophy-outline'       as const, label: 'Achievements',     route: Routes.Achievements   },
            { icon: 'newspaper-outline'    as const, label: 'Community Feed',   route: Routes.CommunityFeed  },
            { icon: 'medical-outline'      as const, label: 'Emergency Map',    route: Routes.NearbyServices },
            { icon: 'heart-outline'        as const, label: 'Donate',           route: Routes.Donation       },
            { icon: 'notifications-outline'as const, label: 'Notifications',    route: Routes.Notifications  },
          ].map((item, i) => (
            <TouchableOpacity
              key={item.route}
              style={[styles.quickRow, i > 0 && { borderTopWidth: 1, borderTopColor: Colors.divider }]}
              onPress={() => navigation.navigate(item.route)}
            >
              <Ionicons name={item.icon} size={22} color={Colors.primary} />
              <Text style={styles.quickLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.background },
  header:     { backgroundColor: Colors.roles.volunteer, padding: 20, flexDirection: 'row', alignItems: 'center' },
  hello:      { fontSize: 18, fontWeight: '800', color: '#fff' },
  role:       { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  badge:      { position: 'absolute', top: -4, right: -4, backgroundColor: Colors.error, borderRadius: 7, width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  badgeTxt:   { color: '#fff', fontSize: 9, fontWeight: '700' },
  statsRow:   { flexDirection: 'row', gap: 10, padding: 16 },
  statCard:   { flex: 1, alignItems: 'center' },
  statVal:    { fontSize: 24, fontWeight: '900' },
  statLabel:  { fontSize: 11, color: Colors.textSecondary, marginTop: 2, textAlign: 'center' },
  quickCard:  { marginHorizontal: 16 },
  quickRow:   { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  quickLabel: { flex: 1, fontSize: 15, color: Colors.text, fontWeight: '500' },
});
