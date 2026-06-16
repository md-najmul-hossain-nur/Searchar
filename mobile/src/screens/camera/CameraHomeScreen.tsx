import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/auth.store';
import { apiClient } from '@api/client';
import { Card } from '@components/ui/Card';
import { Avatar } from '@components/ui/Avatar';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

export function CameraHomeScreen() {
  const navigation  = useNavigation<any>();
  const { user }    = useAuthStore();
  const [earnings, setEarnings]  = useState({ total_hours: 0, total_feeds: 0 });
  const [refreshing, setRefresh] = useState(false);

  async function load() {
    try {
      const { data } = await apiClient.get('/mobile_camera.php', { params: { action: 'earnings' } });
      if (data.success) setEarnings(data.data);
    } catch {}
  }
  useEffect(() => { load(); }, []);

  const menu = [
    { icon: 'videocam-outline'      as const, label: 'My Camera Feeds',    sub: `${earnings.total_feeds} feeds`,     route: Routes.Feeds        },
    { icon: 'cloud-upload-outline'  as const, label: 'Upload New Feed',    sub: 'Add a new CCTV feed',               route: Routes.UploadFeed   },
    { icon: 'cash-outline'          as const, label: 'Earnings',           sub: `${earnings.total_hours}h recorded`, route: Routes.Earnings     },
    { icon: 'wallet-outline'        as const, label: 'Withdraw Earnings',  sub: 'Request bKash / Nagad payment',     route: Routes.Withdrawal   },
    { icon: 'newspaper-outline'     as const, label: 'Community Feed',     sub: 'View & post community updates',     route: Routes.CommunityFeed},
    { icon: 'medical-outline'       as const, label: 'Emergency Map',      sub: 'Hospitals, fire, ambulance',        route: Routes.NearbyServices},
    { icon: 'heart-outline'         as const, label: 'Donate',             sub: 'Support the platform',              route: Routes.Donation     },
    { icon: 'notifications-outline' as const, label: 'Notifications',      sub: 'Alerts & updates',                  route: Routes.Notifications},
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefresh(true); await load(); setRefresh(false); }} tintColor="#fff" />}
      >
        <View style={styles.header}>
          <Avatar uri={user?.profile_photo} name={user?.full_name} role="contributor" size={52} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.hello}>{user?.full_name}</Text>
            <Text style={styles.role}>Camera Contributor</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate(Routes.Notifications)}>
            <Ionicons name="notifications" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Earnings summary */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard} padding={16}>
            <Ionicons name="videocam" size={24} color={Colors.roles.contributor} />
            <Text style={styles.statVal}>{earnings.total_feeds}</Text>
            <Text style={styles.statLabel}>Active Feeds</Text>
          </Card>
          <Card style={styles.statCard} padding={16}>
            <Ionicons name="time" size={24} color={Colors.roles.contributor} />
            <Text style={styles.statVal}>{earnings.total_hours}h</Text>
            <Text style={styles.statLabel}>Recorded</Text>
          </Card>
        </View>

        <View style={{ padding: 16, gap: 12 }}>
          {menu.map((item) => (
            <TouchableOpacity key={item.label} onPress={() => navigation.navigate(item.route)} activeOpacity={0.8}>
              <Card style={styles.menuCard}>
                <View style={styles.menuIcon}>
                  <Ionicons name={item.icon} size={24} color={Colors.roles.contributor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSub}>{item.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: Colors.background },
  header:    { backgroundColor: Colors.roles.contributor, padding: 20, flexDirection: 'row', alignItems: 'center' },
  hello:     { fontSize: 18, fontWeight: '800', color: '#fff' },
  role:      { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  statsRow:  { flexDirection: 'row', gap: 12, padding: 16 },
  statCard:  { flex: 1, alignItems: 'center', gap: 4 },
  statVal:   { fontSize: 22, fontWeight: '900', color: Colors.roles.contributor },
  statLabel: { fontSize: 11, color: Colors.textSecondary },
  menuCard:  { flexDirection: 'row', alignItems: 'center', gap: 14 },
  menuIcon:  { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.roles.contributor + '15', alignItems: 'center', justifyContent: 'center' },
  menuLabel: { fontWeight: '700', fontSize: 15, color: Colors.text },
  menuSub:   { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
