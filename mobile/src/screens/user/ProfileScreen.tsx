import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@store/auth.store';
import { profileApi } from '@api/profile.api';
import { postsApi } from '@api/posts.api';
import { Avatar } from '@components/ui/Avatar';
import { Card } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { PostCard } from '@components/feed/PostCard';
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

  const { data: myPostsRes } = useQuery({
    queryKey: ['myPosts'],
    queryFn: () => postsApi.getMyPosts(1),
  });

  const myPosts = myPostsRes?.data ?? [];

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

  const infoRows: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: string | null }[] = [
    { icon: 'mail-outline',     label: 'Email',        value: profile?.email },
    { icon: 'call-outline',     label: 'Mobile',       value: profile?.mobile },
    { icon: 'location-outline', label: 'City',         value: profile?.city },
    { icon: 'earth-outline',    label: 'Country',      value: profile?.country },
    { icon: 'calendar-outline', label: 'Date of Birth',value: profile?.date_of_birth },
  ];

  const roleColor = Colors.roles[user?.role as keyof typeof Colors.roles] ?? Colors.primary;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        {/* Cover */}
        <View style={[styles.cover, { backgroundColor: roleColor }]} />

        <View style={styles.avatarWrap}>
          <Avatar uri={profile?.profile_photo_url} name={user?.full_name} role={user?.role} size={88} />
        </View>

        <View style={styles.nameArea}>
          <Text style={styles.name}>{user?.full_name}</Text>
          <Badge label={user?.role?.toUpperCase() ?? ''} variant="info" />
          {profile?.bio && <Text style={styles.bio}>{profile.bio}</Text>}
        </View>

        {/* Info rows */}
        <Card style={styles.infoCard}>
          {infoRows.map((r, i) => r.value ? (
            <View key={r.label} style={[styles.infoRow, i > 0 && styles.infoRowBorder]}>
              <Ionicons name={r.icon} size={18} color={roleColor} style={{ marginRight: 10 }} />
              <View>
                <Text style={styles.infoLabel}>{r.label}</Text>
                <Text style={styles.infoValue}>{r.value}</Text>
              </View>
            </View>
          ) : null)}
        </Card>

        {/* Settings */}
        <View style={styles.actions}>
          {[
            { icon: 'create-outline'        as const, label: 'Edit Profile',    route: Routes.EditProfile    },
            { icon: 'lock-closed-outline'   as const, label: 'Change Password', route: Routes.ChangePassword },
            { icon: 'notifications-outline' as const, label: 'Notifications',   route: Routes.Notifications  },
          ].map((item, i) => (
            <TouchableOpacity
              key={item.route}
              style={[styles.actionRow, i > 0 && styles.actionBorder]}
              onPress={() => navigation.navigate(item.route)}
            >
              <Ionicons name={item.icon} size={22} color={roleColor} />
              <Text style={styles.actionText}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* My Posts */}
        <View style={styles.postsHeader}>
          <Ionicons name="newspaper-outline" size={20} color={roleColor} />
          <Text style={styles.postsTitle}>My Posts</Text>
          <TouchableOpacity onPress={() => navigation.navigate(Routes.CreatePost)} style={[styles.newPostBtn, { backgroundColor: roleColor }]}>
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={styles.newPostText}>New Post</Text>
          </TouchableOpacity>
        </View>

        {myPosts.length === 0 ? (
          <View style={styles.noPosts}>
            <Ionicons name="create-outline" size={36} color={Colors.textSecondary} />
            <Text style={styles.noPostsText}>You haven't posted anything yet</Text>
            <TouchableOpacity onPress={() => navigation.navigate(Routes.CreatePost)}>
              <Text style={[styles.noPostsLink, { color: roleColor }]}>Create your first post</Text>
            </TouchableOpacity>
          </View>
        ) : (
          myPosts.map((p) => (
            <PostCard
              key={p.id}
              post={p}
              onPress={() => navigation.navigate(Routes.PostDetail, { postId: p.id })}
            />
          ))
        )}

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
  cover:         { height: 90 },
  avatarWrap:    { marginTop: -44, marginLeft: 20, borderWidth: 3, borderColor: Colors.surface, borderRadius: 50, alignSelf: 'flex-start' },
  nameArea:      { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 6 },
  name:          { fontSize: 22, fontWeight: '800', color: Colors.text },
  bio:           { fontSize: 14, color: Colors.textSecondary, marginTop: 4, lineHeight: 20 },
  infoCard:      { marginHorizontal: 16, marginBottom: 12 },
  infoRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: Colors.divider },
  infoLabel:     { fontSize: 12, color: Colors.textSecondary },
  infoValue:     { fontSize: 14, color: Colors.text, fontWeight: '500' },
  actions:       { marginHorizontal: 16, backgroundColor: Colors.surface, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, marginBottom: 16 },
  actionRow:     { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  actionBorder:  { borderTopWidth: 1, borderTopColor: Colors.divider },
  actionText:    { flex: 1, fontSize: 15, color: Colors.text, fontWeight: '500' },
  postsHeader:   { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginBottom: 8 },
  postsTitle:    { flex: 1, fontSize: 16, fontWeight: '700', color: Colors.text },
  newPostBtn:    { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  newPostText:   { color: '#fff', fontSize: 12, fontWeight: '700' },
  noPosts:       { alignItems: 'center', padding: 32, gap: 8 },
  noPostsText:   { fontSize: 14, color: Colors.textSecondary },
  noPostsLink:   { fontSize: 14, fontWeight: '700', marginTop: 4 },
});
