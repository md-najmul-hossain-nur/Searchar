import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/auth.store';
import { notificationsApi } from '@api/notifications.api';
import { Card } from '@components/ui/Card';
import { Avatar } from '@components/ui/Avatar';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

export function PoliceHomeScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();
  const [unread, setUnread]      = useState(0);
  const [refreshing, setRefresh] = useState(false);

  async function load() {
    const u = await notificationsApi.unreadCount().catch(() => 0);
    setUnread(u);
  }
  useEffect(() => { load(); }, []);

  const menu = [
    { icon: 'document-text-outline'  as const, label: 'Active Cases',        route: Routes.Cases,          sub: 'View and manage crime cases'    },
    { icon: 'megaphone-outline'      as const, label: 'Request Broadcast',   route: Routes.Broadcast,      sub: 'Send emergency broadcast'       },
    { icon: 'checkmark-circle-outline'as const,label: 'Volunteer Proofs',    route: Routes.VolunteerProofs,sub: 'Review mission proof submissions'},
    { icon: 'warning-outline'        as const, label: 'Red Zone Alerts',     route: Routes.RedZone,        sub: 'View active incidents'          },
    { icon: 'newspaper-outline'      as const, label: 'Community Feed',      route: Routes.CommunityFeed,  sub: 'View & post community updates'  },
    { icon: 'medical-outline'          as const, label: 'Emergency Map',       route: Routes.NearbyServices,  sub: 'Hospitals, fire, ambulance'     },
    { icon: 'heart-outline'           as const, label: 'Donate',              route: Routes.Donation,       sub: 'Support the platform'           },
    { icon: 'notifications-outline'  as const, label: 'Notifications',       route: Routes.Notifications,  sub: `${unread} unread`               },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefresh(true); await load(); setRefresh(false); }} tintColor="#fff" />}
      >
        <View style={styles.header}>
          <Avatar uri={user?.profile_photo} name={user?.full_name} role="policeman" size={52} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.hello}>Officer {user?.full_name?.split(' ')[0]}</Text>
            <Text style={styles.role}>Police Officer</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate(Routes.Notifications)}>
            <Ionicons name="notifications" size={24} color="#fff" />
            {unread > 0 && <View style={styles.badge}><Text style={styles.badgeTxt}>{unread}</Text></View>}
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Dashboard</Text>
        <View style={{ padding: 16, gap: 12 }}>
          {menu.map((item) => (
            <TouchableOpacity key={item.route} onPress={() => navigation.navigate(item.route)} activeOpacity={0.8}>
              <Card style={styles.menuCard}>
                <View style={styles.menuIcon}>
                  <Ionicons name={item.icon} size={26} color={Colors.roles.policeman} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSub}>{item.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  header:       { backgroundColor: Colors.roles.policeman, padding: 20, flexDirection: 'row', alignItems: 'center' },
  hello:        { fontSize: 18, fontWeight: '800', color: '#fff' },
  role:         { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  badge:        { position: 'absolute', top: -4, right: -4, backgroundColor: Colors.error, borderRadius: 7, width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  badgeTxt:     { color: '#fff', fontSize: 9, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, margin: 16, marginBottom: 4 },
  menuCard:     { flexDirection: 'row', alignItems: 'center', gap: 14 },
  menuIcon:     { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.roles.policeman + '15', alignItems: 'center', justifyContent: 'center' },
  menuLabel:    { fontWeight: '700', fontSize: 15, color: Colors.text },
  menuSub:      { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
