import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@components/ui/Card';
import { Avatar } from '@components/ui/Avatar';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import { postsApi } from '@api/posts.api';
import { formatRelativeTime } from '@utils/formatters';
import type { Post } from '@t/user.types';

const CATEGORY_COLORS: Record<string, string> = {
  alert:           '#e53935',
  missing_person:  '#f57c00',
  criminal_found:  '#6a1b9a',
  disaster:        '#d84315',
  mission:         '#1565c0',
  general:         '#455a64',
};

interface Props {
  post: Post;
  onPress?: () => void;
}

export function PostCard({ post, onPress }: Props) {
  const navigation = useNavigation<any>();
  const [liked, setLiked]   = useState(post.liked_by_me);
  const [likes, setLikes]   = useState(post.likes_count);
  const [liking, setLiking] = useState(false);

  async function handleLike() {
    if (liking) return;
    setLiking(true);
    // Optimistic update
    setLiked((p) => !p);
    setLikes((p) => liked ? p - 1 : p + 1);
    try {
      const res = await postsApi.toggleLike(post.id);
      setLiked(res.liked_by_me);
      setLikes(res.likes_count);
    } catch {
      // Rollback on error
      setLiked((p) => !p);
      setLikes((p) => liked ? p + 1 : p - 1);
    }
    setLiking(false);
  }

  function handlePress() {
    if (onPress) { onPress(); return; }
    navigation.navigate(Routes.PostDetail, { postId: post.id });
  }

  const catColor = CATEGORY_COLORS[post.category] ?? '#455a64';

  return (
    <Card style={styles.card}>
      {/* Category stripe */}
      <View style={[styles.stripe, { backgroundColor: catColor }]} />

      <View style={styles.inner}>
        {/* Header */}
        <View style={styles.header}>
          <Avatar name={post.author_name} role={post.author_role as any} size={40} />
          <View style={styles.meta}>
            <Text style={styles.name}>{post.author_name}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.time}>{formatRelativeTime(post.created_at)}</Text>
              <View style={[styles.catChip, { backgroundColor: catColor + '20' }]}>
                <Text style={[styles.catText, { color: catColor }]}>{post.category.replace('_', ' ')}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Text */}
        {post.text ? (
          <TouchableOpacity onPress={handlePress} activeOpacity={0.85}>
            <Text style={styles.text} numberOfLines={4}>{post.text}</Text>
          </TouchableOpacity>
        ) : null}

        {/* Image */}
        {post.media_url && post.media_type !== 'video' && (
          <TouchableOpacity onPress={handlePress} activeOpacity={0.92}>
            <Image source={{ uri: post.media_url }} style={styles.image} resizeMode="cover" />
          </TouchableOpacity>
        )}

        {/* Status badge */}
        {post.status === 'pending' && (
          <View style={styles.pendingBadge}>
            <Ionicons name="time-outline" size={13} color="#f57c00" />
            <Text style={styles.pendingText}>Waiting for admin approval — only you can see this</Text>
          </View>
        )}
        {post.status === 'rejected' && (
          <View style={[styles.pendingBadge, { backgroundColor: '#fdecea' }]}>
            <Ionicons name="close-circle-outline" size={13} color="#c62828" />
            <Text style={[styles.pendingText, { color: '#c62828' }]}>Post was rejected by admin</Text>
          </View>
        )}

        {/* Footer — like + comment */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.action} onPress={handleLike} activeOpacity={0.75}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={20}
              color={liked ? '#e53935' : Colors.textSecondary}
            />
            <Text style={[styles.actionText, liked && { color: '#e53935' }]}>{likes}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.action} onPress={handlePress} activeOpacity={0.75}>
            <Ionicons name="chatbubble-outline" size={19} color={Colors.textSecondary} />
            <Text style={styles.actionText}>{post.comments_count}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card:        { marginHorizontal: 12, marginVertical: 6, padding: 0, overflow: 'hidden', flexDirection: 'row' },
  stripe:      { width: 4 },
  inner:       { flex: 1, padding: 14 },
  header:      { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  meta:        { flex: 1, marginLeft: 10 },
  metaRow:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  name:        { fontWeight: '700', fontSize: 14, color: Colors.text },
  time:        { fontSize: 11, color: Colors.textSecondary },
  catChip:     { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  catText:     { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  text:        { fontSize: 14, color: Colors.text, lineHeight: 21, marginBottom: 10 },
  image:       { width: '100%', height: 200, borderRadius: 8, marginBottom: 10 },
  pendingBadge:{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff3e0', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 8 },
  pendingText: { fontSize: 11, color: '#f57c00', fontWeight: '600' },
  footer:      { flexDirection: 'row', gap: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: Colors.divider },
  action:      { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actionText:  { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
});
