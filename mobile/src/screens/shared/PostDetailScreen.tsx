import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Image, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { postsApi } from '@api/posts.api';
import { Avatar } from '@components/ui/Avatar';
import { Colors } from '@constants/colors';
import { formatRelativeTime } from '@utils/formatters';
import type { PostComment, Post } from '@t/user.types';

const CATEGORY_COLORS: Record<string, string> = {
  alert:           '#e53935',
  missing_person:  '#f57c00',
  criminal_found:  '#6a1b9a',
  disaster:        '#d84315',
  mission:         '#1565c0',
  general:         '#455a64',
};

export function PostDetailScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();
  const postId     = route.params?.postId as number;

  const [post, setPost]         = useState<Post | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [liked, setLiked]       = useState(false);
  const [likes, setLikes]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [commentText, setCommentText] = useState('');
  const [sending, setSending]   = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    load();
  }, [postId]);

  async function load() {
    setLoading(true);
    try {
      // Try public feed first, then my_posts (for pending posts on own profile)
      const [feedRes, myRes] = await Promise.all([
        postsApi.getFeed({ page: 1, limit: 50 }),
        postsApi.getMyPosts(1),
      ]);
      const found =
        feedRes.data.find((p) => p.id === postId) ??
        myRes.data.find((p) => p.id === postId) ??
        null;
      if (found) setPost(found);

      const inter = await postsApi.getInteractions(postId);
      setLiked(inter.liked_by_me);
      setLikes(inter.likes_count);
      setComments(inter.comments);
    } catch {}
    setLoading(false);
  }

  async function handleLike() {
    setLiked((p) => !p);
    setLikes((p) => liked ? p - 1 : p + 1);
    try {
      const res = await postsApi.toggleLike(postId);
      setLiked(res.liked_by_me);
      setLikes(res.likes_count);
    } catch {
      setLiked((p) => !p);
      setLikes((p) => liked ? p + 1 : p - 1);
    }
  }

  async function sendComment() {
    if (!commentText.trim() || sending) return;
    setSending(true);
    try {
      const res = await postsApi.addComment(postId, commentText.trim());
      setComments((prev) => [...prev, res.comment]);
      setCommentText('');
      inputRef.current?.blur();
    } catch {}
    setSending(false);
  }

  const catColor = post ? (CATEGORY_COLORS[post.category] ?? '#455a64') : Colors.primary;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={0}>
        {/* Top bar */}
        <View style={[styles.topBar, { backgroundColor: catColor }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Post</Text>
          <View style={{ width: 32 }} />
        </View>

        {loading ? (
          <View style={styles.center}><ActivityIndicator color={Colors.primary} size="large" /></View>
        ) : (
          <FlatList
            data={comments}
            keyExtractor={(c) => String(c.comment_id)}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              post ? (
                <View style={styles.postSection}>
                  {/* Post author */}
                  <View style={styles.postHeader}>
                    <Avatar name={post.author_name} role={post.author_role as any} size={44} />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.postAuthor}>{post.author_name}</Text>
                      <Text style={styles.postTime}>{formatRelativeTime(post.created_at)}</Text>
                    </View>
                    <View style={[styles.catChip, { backgroundColor: catColor + '20' }]}>
                      <Text style={[styles.catText, { color: catColor }]}>{post.category.replace('_', ' ')}</Text>
                    </View>
                  </View>

                  {/* Post body */}
                  {post.text ? <Text style={styles.postText}>{post.text}</Text> : null}
                  {post.media_url && post.media_type !== 'video' && (
                    <Image source={{ uri: post.media_url }} style={styles.postImage} resizeMode="cover" />
                  )}

                  {/* Like row */}
                  <View style={styles.likeRow}>
                    <TouchableOpacity style={styles.likeBtn} onPress={handleLike} activeOpacity={0.75}>
                      <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? '#e53935' : Colors.textSecondary} />
                      <Text style={[styles.likeCount, liked && { color: '#e53935' }]}>{likes} Likes</Text>
                    </TouchableOpacity>
                    <View style={styles.likeBtn}>
                      <Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />
                      <Text style={styles.likeCount}>{comments.length} Comments</Text>
                    </View>
                  </View>

                  <View style={styles.divider} />
                  <Text style={styles.commentsTitle}>Comments</Text>
                </View>
              ) : null
            }
            renderItem={({ item }) => (
              <View style={styles.commentRow}>
                <Avatar name={item.actor_name} role={item.actor_role as any} size={34} />
                <View style={styles.commentBubble}>
                  <Text style={styles.commentName}>{item.actor_name}</Text>
                  <Text style={styles.commentText}>{item.comment_text}</Text>
                  <Text style={styles.commentTime}>{formatRelativeTime(item.created_at)}</Text>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.noComments}>No comments yet. Be the first!</Text>
            }
            contentContainerStyle={{ paddingBottom: 8 }}
          />
        )}

        {/* Comment input */}
        <View style={styles.inputRow}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Write a comment..."
            placeholderTextColor={Colors.textSecondary}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: commentText.trim() ? Colors.primary : Colors.border }]}
            onPress={sendComment}
            disabled={!commentText.trim() || sending}
          >
            {sending
              ? <ActivityIndicator size="small" color="#fff" />
              : <Ionicons name="send" size={18} color="#fff" />
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: Colors.background },
  center:        { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  topBarTitle:   { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '700', fontSize: 17 },
  postSection:   { backgroundColor: Colors.surface, marginBottom: 8 },
  postHeader:    { flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 10 },
  postAuthor:    { fontWeight: '700', fontSize: 15, color: Colors.text },
  postTime:      { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  catChip:       { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  catText:       { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  postText:      { fontSize: 15, color: Colors.text, lineHeight: 22, paddingHorizontal: 16, paddingBottom: 14 },
  postImage:     { width: '100%', height: 250 },
  likeRow:       { flexDirection: 'row', gap: 24, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: Colors.divider },
  likeBtn:       { flexDirection: 'row', alignItems: 'center', gap: 6 },
  likeCount:     { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  divider:       { height: 1, backgroundColor: Colors.divider },
  commentsTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, padding: 14, paddingBottom: 8 },
  commentRow:    { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, gap: 10, alignItems: 'flex-start' },
  commentBubble: { flex: 1, backgroundColor: Colors.background, borderRadius: 12, padding: 10 },
  commentName:   { fontWeight: '700', fontSize: 13, color: Colors.text, marginBottom: 3 },
  commentText:   { fontSize: 13, color: Colors.text, lineHeight: 18 },
  commentTime:   { fontSize: 11, color: Colors.textSecondary, marginTop: 4 },
  noComments:    { textAlign: 'center', color: Colors.textSecondary, padding: 24, fontSize: 14 },
  inputRow:      { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.surface },
  input:         { flex: 1, borderWidth: 1, borderColor: Colors.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14, color: Colors.text, maxHeight: 100 },
  sendBtn:       { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
