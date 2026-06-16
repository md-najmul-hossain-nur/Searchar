import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/auth.store';
import { useAppStore } from '@store/app.store';
import { notificationsApi } from '@api/notifications.api';
import { volunteerApi } from '@api/volunteer.api';
import { Card } from '@components/ui/Card';
import { Avatar } from '@components/ui/Avatar';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

const quickActions = [
  { icon: 'search-outline'       as const, label: 'Missing\nPersons',  route: Routes.MissingPersons,  color: Colors.error    },
  { icon: 'add-circle-outline'   as const, label: 'Report\nMissing',   route: Routes.ReportMissing,   color: Colors.warning  },
  { icon: 'newspaper-outline'    as const, label: 'Community\nFeed',   route: Routes.Feed,            color: Colors.primary  },
  { icon: 'medical-outline'      as const, label: 'Emergency\nMap',    route: Routes.NearbyServices,  color: '#c62828'       },
  { icon: 'heart-outline'        as const, label: 'Donate\nnow',       route: Routes.Donation,        color: '#e53935'       },
  { icon: 'notifications-outline'as const, label: 'Notifications',     route: Routes.Notifications,   color: Colors.info     },
];

export function HomeScreen() {
  const navigation             = useNavigation<any>();
  const { user }               = useAuthStore();
  const { setUnreadNotifications, unreadNotifications } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  const [volunteerStats, setVolunteerStats] = useState<{ total: number; completed: number; pending: number } | null>(null);

  const loadUnread = useCallback(async () => {
    try {
      const count = await notificationsApi.unreadCount();
      setUnreadNotifications(count);
    } catch {}
  }, [setUnreadNotifications]);

  const loadVolunteerStats = useCallback(async () => {
    try {
      const stats = await volunteerApi.achievements();
      // Only show volunteer section if user has at least 1 mission (has combo role)
      if (stats.total > 0 || stats.completed > 0) setVolunteerStats(stats);
    } catch {}
  }, []);

  useEffect(() => { loadUnread(); loadVolunteerStats(); }, [loadUnread, loadVolunteerStats]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadUnread(), loadVolunteerStats()]);
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.full_name?.split(' ')[0]} 👋</Text>
            <Text style={styles.subGreeting}>Stay safe with Searchar</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate(Routes.Notifications)}>
            <View>
              <Ionicons name="notifications" size={26} color="#fff" />
              {unreadNotifications > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Profile card */}
        <Card style={styles.profileCard}>
          <View style={styles.profileRow}>
            <Avatar uri={user?.profile_photo} name={user?.full_name} role={user?.role} size={52} />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.full_name}</Text>
              <Text style={styles.profileRole}>{user?.role?.toUpperCase()}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate(Routes.Profile)}>
              <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.grid}>
          {quickActions.map((a) => (
            <TouchableOpacity
              key={a.route}
              style={styles.actionCard}
              onPress={() => navigation.navigate(a.route)}
              activeOpacity={0.8}
            >
              <View style={[styles.actionIcon, { backgroundColor: a.color + '20' }]}>
                <Ionicons name={a.icon} size={28} color={a.color} />
              </View>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Volunteer section (only if user has combo volunteer role) */}
        {volunteerStats ? (
          <>
            <Text style={styles.sectionTitle}>Volunteer Activity</Text>
            <View style={styles.volunteerRow}>
              {[
                { label: 'Total',     value: volunteerStats.total,     color: Colors.roles.volunteer },
                { label: 'Done',      value: volunteerStats.completed, color: Colors.success         },
                { label: 'Active',    value: volunteerStats.pending,   color: Colors.warning         },
              ].map((s) => (
                <TouchableOpacity
                  key={s.label}
                  style={[styles.volunteerCard, { borderTopColor: s.color, borderTopWidth: 3 }]}
                  onPress={() => navigation.navigate(Routes.Missions)}
                >
                  <Text style={[styles.volunteerVal, { color: s.color }]}>{s.value}</Text>
                  <Text style={styles.volunteerLabel}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.volunteerLink}
              onPress={() => navigation.navigate(Routes.Missions)}
            >
              <Ionicons name="clipboard-outline" size={18} color={Colors.roles.volunteer} />
              <Text style={styles.volunteerLinkText}>View My Missions</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.roles.volunteer} />
            </TouchableOpacity>
          </>
        ) : (
          /* Show Apply as Volunteer banner for regular users */
          <TouchableOpacity
            style={styles.applyBanner}
            onPress={() => navigation.navigate(Routes.VolunteerApply)}
            activeOpacity={0.85}
          >
            <View style={styles.applyIconWrap}>
              <Ionicons name="shield-checkmark-outline" size={28} color={Colors.roles.volunteer} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.applyTitle}>Become a Volunteer</Text>
              <Text style={styles.applySub}>Help your community — earn XP &amp; ranks</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.roles.volunteer} />
          </TouchableOpacity>
        )}

        {/* Emergency banner */}
        <Card style={styles.emergencyCard} padding={18}>
          <View style={styles.emergencyRow}>
            <Ionicons name="warning" size={28} color={Colors.error} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.emergencyTitle}>Emergency?</Text>
              <Text style={styles.emergencyText}>Call 999 or use the national emergency helpline</Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: Colors.background },
  scroll:         { flex: 1 },
  header:         { backgroundColor: Colors.primary, padding: 20, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting:       { fontSize: 20, fontWeight: '800', color: '#fff' },
  subGreeting:    { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  badge:          { position: 'absolute', top: -5, right: -5, backgroundColor: Colors.error, borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  badgeText:      { color: '#fff', fontSize: 10, fontWeight: '700' },
  profileCard:    { margin: 16, marginTop: -20 },
  profileRow:     { flexDirection: 'row', alignItems: 'center' },
  profileInfo:    { flex: 1, marginLeft: 12 },
  profileName:    { fontWeight: '700', fontSize: 16, color: Colors.text },
  profileRole:    { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle:   { fontSize: 16, fontWeight: '700', color: Colors.text, marginHorizontal: 16, marginBottom: 12, marginTop: 4 },
  grid:           { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10, gap: 10, marginBottom: 16 },
  actionCard:     { width: '46%', backgroundColor: Colors.surface, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  actionIcon:     { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  actionLabel:    { fontSize: 13, fontWeight: '600', color: Colors.text, textAlign: 'center', lineHeight: 18 },
  emergencyCard:  { margin: 16, borderLeftWidth: 4, borderLeftColor: Colors.error },
  emergencyRow:   { flexDirection: 'row', alignItems: 'center' },
  emergencyTitle: { fontWeight: '700', fontSize: 15, color: Colors.error },
  emergencyText:  { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  volunteerRow:   { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  volunteerCard:  { flex: 1, backgroundColor: Colors.surface, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  volunteerVal:   { fontSize: 22, fontWeight: '900' },
  volunteerLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  volunteerLink:  { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginBottom: 8, backgroundColor: Colors.roles.volunteer + '10', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: Colors.roles.volunteer + '30' },
  volunteerLinkText: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.roles.volunteer },
  applyBanner:    { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.roles.volunteer + '10', borderWidth: 1, borderColor: Colors.roles.volunteer + '30', borderRadius: 14, padding: 16 },
  applyIconWrap:  { width: 52, height: 52, borderRadius: 14, backgroundColor: Colors.roles.volunteer + '20', alignItems: 'center', justifyContent: 'center' },
  applyTitle:     { fontWeight: '700', fontSize: 15, color: Colors.roles.volunteer },
  applySub:       { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
