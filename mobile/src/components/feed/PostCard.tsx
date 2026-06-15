import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@components/ui/Card';
import { Avatar } from '@components/ui/Avatar';
import { Badge } from '@components/ui/Badge';
import { Colors } from '@constants/colors';
import { formatRelativeTime } from '@utils/formatters';
import type { Post } from '@t/user.types';

interface Props {
  post: Post;
  onPress?: () => void;
}

const categoryVariant: Record<string, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
  missing:   'error',
  found:     'success',
  crime:     'warning',
  fire:      'error',
  general:   'default',
  rescue:    'info',
};

export function PostCard({ post, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Avatar name={post.author_name} role={post.author_role} size={40} />
          <View style={styles.meta}>
            <Text style={styles.name}>{post.author_name}</Text>
            <Text style={styles.time}>{formatRelativeTime(post.created_at)}</Text>
          </View>
          <Badge
            label={post.category}
            variant={categoryVariant[post.category] ?? 'default'}
          />
        </View>

        {post.text ? <Text style={styles.text} numberOfLines={4}>{post.text}</Text> : null}

        {post.media_url && post.media_type !== 'video' && (
          <Image source={{ uri: post.media_url }} style={styles.image} resizeMode="cover" />
        )}

        <View style={styles.footer}>
          <View style={styles.stat}>
            <Ionicons name="heart-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.statText}>{post.likes_count}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="chatbubble-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.statText}>{post.comments_count}</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:      { marginHorizontal: 16, marginVertical: 6 },
  header:    { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  meta:      { flex: 1, marginLeft: 10 },
  name:      { fontWeight: '700', fontSize: 14, color: Colors.text },
  time:      { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  text:      { fontSize: 14, color: Colors.text, lineHeight: 20, marginBottom: 10 },
  image:     { width: '100%', height: 200, borderRadius: 8, marginBottom: 10 },
  footer:    { flexDirection: 'row', gap: 16, paddingTop: 8, borderTopWidth: 1, borderTopColor: Colors.divider },
  stat:      { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText:  { fontSize: 13, color: Colors.textSecondary },
});
