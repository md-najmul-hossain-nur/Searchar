import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/auth.store';
import { profileApi } from '@api/profile.api';
import { Avatar } from '@components/ui/Avatar';
import { Card } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';

export function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const navigation       = useNavigation<any>();
  const [logoutLoading, setLogoutLoading] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  });

  async function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: async () => {
          setLogoutLoading(true);
          await logout();
          setLogoutLoading(false);
        },
      },
    ]);
  }

  if (isLoading) return <LoadingSpinner fullScreen />;

  const rows: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: string | null }[] = [
    { icon: 'mail-outline',     label: 'Email',   value: profile?.email },
    { icon: 'call-outline',     label: 'Mobile',  value: profile?.mobile },
    { icon: 'location-outline', label: 'City',    value: profile?.city },
    { icon: 'earth-outline',    label: 'Country', value: profile?.country },
    { icon: 'calendar-outline', label: 'Date of Birth', value: profile?.date_of_birth },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        {/* Cover + avatar */}
        <View style={styles.coverArea}>
          <View style={styles.cover} />
          <View style={styles.avatarWrap}>
            <Avatar uri={profile?.profile_photo_url} name={user?.full_name} role={user?.role} size={88} />
          </View>
        </View>

        <View style={styles.nameArea}>
          <Text style={styles.name}>{user?.full_name}</Text>
          <Badge label={user?.role?.toUpperCase() ?? ''} variant="info" />
          {profile?.bio && <Text style={styles.bio}>{profile.bio}</Text>}
        </View>

        {/* Info rows */}
        <Card style={styles.infoCard}>
          {rows.map((r, i) => r.value ? (
            <View key={r.label} style={[styles.infoRow, i > 0 && styles.infoRowBorder]}>
              <Ionicons name={r.icon} size={18} color={Colors.primary} style={{ marginRight: 10 }} />
              <View>
                <Text style={styles.infoLabel}>{r.label}</Text>
                <Text style={styles.infoValue}>{r.value}</Text>
              </View>
            </View>
          ) : null)}
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate(Routes.Notifications)}>
            <Ionicons name="notifications-outline" size={22} color={Colors.primary} />
            <Text style={styles.actionText}>Notifications</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={{ padding: 20 }}>
          <Button
            label="Sign Out"
            onPress={handleLogout}
            loading={logoutLoading}
            variant="danger"
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: Colors.background },
  coverArea:     { height: 120, position: 'relative' },
  cover:         { height: 90, backgroundColor: Colors.primary },
  avatarWrap:    { position: 'absolute', bottom: -4, left: 20, borderWidth: 3, borderColor: Colors.surface, borderRadius: 50 },
  nameArea:      { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 16, gap: 6 },
  name:          { fontSize: 22, fontWeight: '800', color: Colors.text },
  bio:           { fontSize: 14, color: Colors.textSecondary, marginTop: 4, lineHeight: 20 },
  infoCard:      { marginHorizontal: 16, marginBottom: 12 },
  infoRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: Colors.divider },
  infoLabel:     { fontSize: 12, color: Colors.textSecondary },
  infoValue:     { fontSize: 14, color: Colors.text, fontWeight: '500' },
  actions:       { marginHorizontal: 16, backgroundColor: Colors.surface, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, marginBottom: 12 },
  actionRow:     { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  actionText:    { flex: 1, fontSize: 15, color: Colors.text, fontWeight: '500' },
});
